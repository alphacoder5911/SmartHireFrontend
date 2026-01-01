import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="h-[80vh] flex flex-col items-center justify-center px-4 text-center">
      <h1 className="text-4xl font-bold text-indigo-700 mb-4">
        Welcome to SmartHire
      </h1>
      <p className="text-gray-600 max-w-xl mb-6">
        Upload your resume, get parsed automatically, generate ATS score,
        and build a professional candidate profile instantly.
      </p>

      <div className="flex gap-4">
        <Link
          to="/login"
          className="px-6 py-2 bg-indigo-600 text-white rounded-lg"
        >
          Login
        </Link>
        <Link
          to="/register"
          className="px-6 py-2 bg-green-600 text-white rounded-lg"
        >
          Register
        </Link>
      </div>
    </div>
  );
}
