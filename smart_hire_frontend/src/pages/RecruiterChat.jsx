import { useState, useRef, useEffect } from "react";
import { searchCandidatesChat } from "../api/recruiter";

export default function RecruiterChat() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([{ 
    sender: "bot", 
    text: "AI Search active. Try searching for specific companies or 'Java but not Python'." 
  }]);
  const [loading, setLoading] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null); 
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // CRITICAL FIX: The clean function extracts text from objects like {title: "Java"}
  // This prevents the "Objects are not valid as a React child" crash.
  const clean = (val) => {
    if (val === null || val === undefined) return "";
    if (typeof val === 'object') {
      return val.title || val.name || val.label || JSON.stringify(val);
    }
    return String(val);
  };

  async function handleSend(e) {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { sender: "user", text: input };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const data = await searchCandidatesChat(input);
      setInput("");
      
      const botMsg = {
        sender: "bot",
        text: data.count > 0 
          ? `I found ${data.count} candidates matching your request.` 
          : "No candidates found matching those criteria.",
      };

      setMessages(prev => [...prev, botMsg, { 
        sender: "results", 
        candidates: data.candidates || [] 
      }]);
    } catch (err) {
      setMessages(prev => [...prev, { sender: "bot", text: "Connection error. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-gray-50 font-sans relative">
      
      {/* 1. THE MODAL (Z-INDEX FIX) */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          {/* Blur Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            onClick={() => setSelectedCandidate(null)} 
          />
          
          {/* Modal Content */}
          <div className="relative bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-6 border-b flex justify-between items-center bg-indigo-600 text-white">
              <h2 className="text-xl font-bold">{clean(selectedCandidate.name)}</h2>
              <button onClick={() => setSelectedCandidate(null)} className="text-2xl hover:opacity-70">&times;</button>
            </div>

            <div className="p-8 overflow-y-auto space-y-6">
              <div className="flex gap-4">
                <div className="flex-1 bg-gray-50 p-4 rounded-xl">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">Experience</span>
                  <p className="text-indigo-900 font-bold text-lg">{selectedCandidate.experience || 0} Years</p>
                </div>
                <div className="flex-1 bg-gray-50 p-4 rounded-xl">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">Contact</span>
                  <p className="text-gray-700 font-medium">{clean(selectedCandidate.email)}</p>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase block mb-2">Technical Skills</span>
                <div className="flex flex-wrap gap-2">
                  {selectedCandidate.skills?.map((s, i) => (
                    <span key={i} className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-bold">
                      {clean(s)}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase block mb-2">Detailed Summary</span>
                <p className="text-sm text-gray-600 leading-relaxed bg-indigo-50/50 p-4 rounded-xl border-l-4 border-indigo-400 italic">
                  {clean(selectedCandidate.summary) || "No summary provided."}
                </p>
              </div>
            </div>

            <div className="p-4 bg-gray-50 border-t flex justify-end">
              <button 
                onClick={() => setSelectedCandidate(null)}
                className="px-8 py-2 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. CHAT MESSAGES AREA */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
            {(msg.sender === "user" || msg.sender === "bot") && (
              <div className={`p-4 rounded-2xl max-w-md shadow-sm text-sm ${
                msg.sender === "user" ? "bg-indigo-600 text-white" : "bg-white border border-gray-200 text-gray-800"
              }`}>
                {clean(msg.text)}
              </div>
            )}

            {msg.sender === "results" && (
              <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
                {msg.candidates.map((cand, i) => (
                  <div key={i} className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-indigo-900">{clean(cand.name)}</h3>
                        <p className="text-xs text-gray-400">{clean(cand.email)}</p>
                      </div>
                      <span className="bg-green-100 text-green-700 text-[10px] font-black px-2 py-1 rounded">
                        {cand.experience || 0} YRS
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1 mb-4">
                      {cand.skills?.slice(0, 4).map((s, si) => (
                        <span key={si} className="text-[9px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                          {clean(s)}
                        </span>
                      ))}
                      {cand.skills?.length > 4 && <span className="text-[9px] text-gray-400">+{cand.skills.length - 4}</span>}
                    </div>

                    <button 
                      onClick={() => setSelectedCandidate(cand)}
                      className="mt-auto w-full py-2.5 bg-indigo-600 text-white text-xs font-bold rounded-xl hover:bg-indigo-700 active:scale-95 transition-all"
                    >
                      View Profile
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && <div className="text-indigo-600 text-xs font-bold animate-pulse">Analysing profiles...</div>}
        <div ref={bottomRef} />
      </div>

      {/* 3. INPUT FORM */}
      <div className="p-4 bg-white border-t border-gray-100">
        <form onSubmit={handleSend} className="max-w-4xl mx-auto flex gap-3">
          <input 
            className="flex-1 bg-gray-50 border border-gray-200 rounded-2xl px-6 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            placeholder="e.g. Candidates who interned at Presecure Solutions..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button 
            type="submit" 
            disabled={loading}
            className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-bold text-sm hover:bg-indigo-700 disabled:bg-gray-300 transition-colors shadow-lg shadow-indigo-200"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}