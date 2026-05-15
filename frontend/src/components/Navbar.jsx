import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-gray-800 text-white p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold tracking-tight hover:text-blue-400 transition">GymMS</Link>
        <div className="flex items-center space-x-6">
          <Link to="/dashboard" className="hover:text-blue-400 transition">Dashboard</Link>
          {user && (
            <>
              {user.role === 'Admin' && <Link to="/admin/users" className="hover:text-blue-400 transition">Users</Link>}
              <Link to="/sessions" className="hover:text-blue-400 transition">Sessions</Link>
              <Link to="/plans" className="hover:text-blue-400 transition">Plans</Link>
              <button
                onClick={logout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded-md transition duration-200"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
