import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white shadow-md border-b sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <h1
          className="text-2xl font-bold text-blue-700 cursor-pointer hover:text-blue-800 transition"
          onClick={() => navigate("/")}
        >
          PeerView
        </h1>
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/")}
            className={`px-4 py-2 rounded-lg transition ${
              isActive("/")
                ? "bg-blue-600 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            Home
          </button>
          <button
            onClick={() => navigate("/post")}
            className={`px-4 py-2 rounded-lg transition ${
              isActive("/post")
                ? "bg-blue-600 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            Post
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-lg text-red-600 hover:bg-red-50 transition"
          >
            Logout
          </button>
          <span className="text-gray-700 border-l pl-4 ml-2">
            👋 {user?.name}
          </span>
        </div>
      </div>
    </nav>
  );
}