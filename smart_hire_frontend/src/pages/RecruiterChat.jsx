import { useState, useRef, useEffect } from "react";
import { searchCandidatesChat } from "../api/recruiter";

export default function RecruiterChat() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! I am your AI Recruitment Assistant. Tell me what kind of candidate you are looking for (e.g., 'I need a Java developer with 5 years experience').",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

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
      
      // 1. Bot Text Response
      const botMsg = {
        sender: "bot",
        text: `Found ${data.count} candidates matching your criteria.`,
        filters: data.filters_used, // Optional: show what filters were applied
      };
      
      // 2. Candidate Cards
      const candidateMsg = {
        sender: "results",
        candidates: data.candidates,
      };

      setMessages((prev) => [...prev, botMsg, candidateMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Sorry, I encountered an error searching." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4 shadow-sm">
        <h1 className="text-xl font-bold text-indigo-700">Recruiter AI Assistant</h1>
        <p className="text-sm text-gray-500">Smart Search powered by Gemini</p>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${
              msg.sender === "user" ? "justify-end" : "justify-start"
            }`}
          >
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
                  <div className="mt-2 text-xs bg-gray-100 p-2 rounded">
                    <strong>Filters Applied:</strong>
                    <br />
                    Skills: {msg.filters.skills?.join(", ") || "Any"}
                    <br />
                    Exp: {msg.filters.min_experience} years
                  </div>
                )}
              </div>
            )}

            {/* Results Cards */}
            {msg.sender === "results" && (
              <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                {msg.candidates.map((cand) => (
                  <div key={cand.id} className="bg-white p-4 rounded-xl border shadow-sm hover:shadow-md transition">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-lg text-gray-800">{cand.name}</h3>
                        <p className="text-sm text-gray-500">{cand.email}</p>
                      </div>
                      <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded">
                        {cand.experience} Yrs Exp
                      </span>
                    </div>
                    
                    <div className="mt-3 flex flex-wrap gap-1">
                      {cand.skills.slice(0, 4).map((skill, i) => (
                        <span key={i} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded">
                          {skill}
                        </span>
                      ))}
                      {cand.skills.length > 4 && <span className="text-xs text-gray-400">+{cand.skills.length - 4} more</span>}
                    </div>

                    <div className="mt-3 pt-3 border-t text-sm text-gray-600 line-clamp-2">
                      {cand.summary || "No summary available."}
                    </div>
                    
                    <button className="mt-3 w-full py-1.5 border border-indigo-600 text-indigo-600 rounded hover:bg-indigo-50 text-sm font-medium">
                      View Profile
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && <div className="text-gray-400 text-sm animate-pulse ml-4">AI is thinking...</div>}
        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white p-4 border-t">
        <form onSubmit={handleSend} className="flex gap-3 max-w-4xl mx-auto">
          <input
            className="flex-1 border border-gray-300 rounded-full px-5 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
            placeholder="Describe the candidate you need..."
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