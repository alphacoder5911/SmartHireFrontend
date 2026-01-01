import { useState, useRef, useEffect } from "react";
import { searchCandidatesChat } from "../api/recruiter";
import { getMe } from "../api/auth";

export default function RecruiterDashboard() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recruiterName, setRecruiterName] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    getMe().then(data => {
        const user = data.user || data;
        setRecruiterName(user.name || "Recruiter");
    }).catch(() => {});

    setMessages([{
        sender: "bot",
        text: "Hello! I am your AI Recruitment Assistant. Tell me what kind of candidate you are looking for."
    }]);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e) {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const data = await searchCandidatesChat(userMsg.text);
      
      const botMsg = {
        sender: "bot",
        text: `I found ${data.count} candidates that match your requirements.`,
        filters: data.filters_used,
      };
      
      const candidateMsg = {
        sender: "results",
        candidates: data.candidates || [],
      };

      setMessages((prev) => [...prev, botMsg, candidateMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Sorry, I couldn't complete the search. Please check the backend logs." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4 shadow-sm flex justify-between items-center">
        <div>
            <h1 className="text-xl font-bold text-indigo-700">Recruiter Dashboard</h1>
            <p className="text-sm text-gray-500">Welcome, {recruiterName}</p>
        </div>
        <div className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full font-bold uppercase tracking-wider">
            AI Search Active
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
            
            {/* User Message */}
            {msg.sender === "user" && (
              <div className="bg-indigo-600 text-white px-5 py-3 rounded-2xl rounded-tr-none max-w-xl shadow-md">
                {msg.text}
              </div>
            )}

            {/* Bot Message */}
            {msg.sender === "bot" && (
              <div className="bg-white border text-gray-800 px-5 py-3 rounded-2xl rounded-tl-none max-w-xl shadow-sm">
                <p>{msg.text}</p>
                {msg.filters && (
                  <div className="mt-3 text-xs bg-gray-100 p-2 rounded border border-gray-200">
                    <strong>Search Filters Applied:</strong>
                    <ul className="list-disc list-inside mt-1 text-gray-600">
                        {msg.filters.skills?.length > 0 && <li>Skills: {msg.filters.skills.join(", ")}</li>}
                        {msg.filters.min_experience > 0 && <li>Min Experience: {msg.filters.min_experience} Years</li>}
                        {msg.filters.role_keywords?.length > 0 && <li>Keywords: {msg.filters.role_keywords.join(", ")}</li>}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Results Cards */}
            {msg.sender === "results" && (
              <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                {msg.candidates.map((cand) => (
                  <div key={cand.id} className="bg-white p-4 rounded-xl border shadow-sm hover:shadow-md transition group">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-lg text-gray-800 group-hover:text-indigo-600 transition">{cand.name}</h3>
                        <p className="text-sm text-gray-500">{cand.email}</p>
                      </div>
                      <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded">
                        {cand.experience} Yrs
                      </span>
                    </div>
                    
                    <div className="mt-3 flex flex-wrap gap-1">
                      {(cand.skills || []).slice(0, 4).map((skill, i) => (
                        <span key={i} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded border border-indigo-100">
                          {skill}
                        </span>
                      ))}
                      {cand.skills.length > 4 && <span className="text-xs text-gray-400">+{cand.skills.length - 4}</span>}
                    </div>

                    <div className="mt-3 pt-3 border-t text-sm text-gray-600 line-clamp-2">
                      {cand.summary || "No summary available."}
                    </div>
                    
                    <button className="mt-3 w-full py-1.5 border border-indigo-600 text-indigo-600 rounded hover:bg-indigo-600 hover:text-white text-sm font-medium transition">
                      View Profile
                    </button>
                  </div>
                ))}
                {msg.candidates.length === 0 && (
                    <div className="col-span-3 text-center text-gray-500 italic py-4 bg-gray-100 rounded-lg">
                        No candidates found matching those criteria.
                    </div>
                )}
              </div>
            )}
          </div>
        ))}
        {loading && (
            <div className="flex items-center gap-2 text-gray-400 text-sm ml-4">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                Thinking...
            </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white p-4 border-t">
        <form onSubmit={handleSend} className="flex gap-3 max-w-4xl mx-auto">
          <input
            className="flex-1 border border-gray-300 rounded-full px-5 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
            placeholder="e.g. Find me a Java Developer with 5+ years of experience in Bangalore..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 text-white rounded-full px-8 py-3 font-semibold hover:bg-indigo-700 transition shadow-md disabled:bg-gray-400"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}