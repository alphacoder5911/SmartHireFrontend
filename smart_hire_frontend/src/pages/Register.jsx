import { useState } from "react";
import { registerUser } from "../api/auth";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("candidate"); // Default role
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    try {
      const data = await registerUser({ name, email, password, role });
      localStorage.setItem("token", data.token);
      
      // Redirect based on role
      if (data.user.role === "recruiter") {
        nav("/recruiter-dashboard");
      } else {
        nav("/profile");
      }
    } catch (err) {
      alert(err?.response?.data?.error || "Register failed");
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 px-4">
      <form onSubmit={submit} className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        <h2 className="text-3xl font-bold mb-6 text-center text-indigo-700">Create Account</h2>

        {/* Role Toggle */}
        <div className="flex bg-gray-100 p-1 rounded-lg mb-6">
          <button
            type="button"
            onClick={() => setRole("candidate")}
            className={`flex-1 py-2 rounded-md text-sm font-semibold transition-all ${
              role === "candidate" 
                ? "bg-white text-indigo-600 shadow-sm" 
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Job Seeker
          </button>
          <button
            type="button"
            onClick={() => setRole("recruiter")}
            className={`flex-1 py-2 rounded-md text-sm font-semibold transition-all ${
              role === "recruiter" 
                ? "bg-white text-indigo-600 shadow-sm" 
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Recruiter
          </button>
        </div>

        <div className="space-y-4">
            <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Full Name</label>
                <input
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full mt-1 border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="John Doe"
                />
            </div>

            <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Email</label>
                <input
                    required
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full mt-1 border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="john@example.com"
                />
            </div>

            <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Password</label>
                <input
                    required
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full mt-1 border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="••••••••"
                />
            </div>
        </div>

        <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg mt-6 transition">
          Register as {role === 'candidate' ? 'Candidate' : 'Recruiter'}
        </button>
        
        <p className="text-center mt-4 text-sm text-gray-600">
            Already have an account? <Link to="/login" className="text-indigo-600 font-bold hover:underline">Login</Link>
        </p>
      </form>
    </div>
  );
}