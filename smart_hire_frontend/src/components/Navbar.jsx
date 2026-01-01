import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getMe } from "../api/auth";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (token) {
      getMe().then((data) => setUser(data.user || data)).catch(() => {});
    }
  }, [token]);

  function handleLogout() {
    localStorage.removeItem("token");
    setUser(null);
    navigate("/login");
  }

  return (
    <nav className="bg-white border-b shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-indigo-700 flex items-center gap-2">
          <span>🚀</span> SmartHire
        </Link>

        <div className="flex items-center gap-6">
          {!token ? (
            <>
              <Link to="/login" className="text-gray-600 hover:text-indigo-600 font-medium">Login</Link>
              <Link to="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition">Get Started</Link>
            </>
          ) : (
            <>
              {/* === CANDIDATE LINKS === */}
              {user?.role === 'candidate' && (
                <>
                    <Link to="/jobs" className="text-gray-600 hover:text-indigo-600 font-medium">Find Jobs</Link>
                    <Link to="/profile" className="text-gray-600 hover:text-indigo-600 font-medium">My Profile</Link>
                    {/* Dashboard shows parsing history, maybe useful */}
                    <Link to="/dashboard" className="text-gray-600 hover:text-indigo-600 font-medium">History</Link>
                </>
              )}

              {/* === RECRUITER LINKS === */}
              {user?.role === 'recruiter' && (
                <>
                    <Link to="/recruiter-dashboard" className="text-indigo-600 font-bold border border-indigo-200 bg-indigo-50 px-3 py-1 rounded hover:bg-indigo-100">
                        Smart Dashboard
                    </Link>
                    <Link to="/recruiter-profile" className="text-gray-600 hover:text-indigo-600 font-medium">
                        My Profile
                    </Link>
                </>
              )}

              <button onClick={handleLogout} className="text-red-500 hover:text-red-700 font-medium">
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}