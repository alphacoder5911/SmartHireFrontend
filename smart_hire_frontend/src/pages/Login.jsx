import { useState } from "react";
import { loginUser } from "../api/auth";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    try {
      const data = await loginUser(email, password);
      localStorage.setItem("token", data.token);

      // --- LOGIC CHANGE FOR REDIRECT ---
      if (data.user.role === "recruiter") {
        nav("/recruiter-dashboard");
      } else {
        nav("/profile");
      }
    } catch (err) {
      alert(err?.response?.data?.error || "Login failed");
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 px-4">
      <form
        className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md"
        onSubmit={submit}
      >
        <h2 className="text-3xl font-bold mb-2 text-center text-indigo-700">
          Welcome Back
        </h2>
        <p className="text-center text-gray-500 mb-6">Login to access your dashboard</p>

        <div className="space-y-4">
            <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Email</label>
                <input
                    required
                    type="email"
                    className="w-full mt-1 border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="john@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
            </div>

            <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Password</label>
                <input
                    required
                    type="password"
                    className="w-full mt-1 border p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
            </div>
        </div>

        <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg mt-6 transition">
          Login
        </button>

        <p className="text-center mt-4 text-sm text-gray-600">
            Don't have an account? <Link to="/register" className="text-indigo-600 font-bold hover:underline">Register</Link>
        </p>
      </form>
    </div>
  );
}