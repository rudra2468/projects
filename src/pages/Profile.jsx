import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  if (!auth.isAuthenticated) {
    return (
      <div className="p-4 pt-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Please Login</h1>
        <button 
          onClick={() => navigate('/login')}
          className="bg-indigo-500 text-white px-8 py-3 rounded-full font-medium"
        >
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 pt-4 max-w-md mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
      
      <div className="bg-gray-50 p-6 rounded-lg">
        <h2 className="text-lg font-semibold mb-2">Welcome back!</h2>
        <p className="text-3xl font-bold text-indigo-600">{auth.user.name}</p>
        <p className="text-gray-600">{auth.user.email}</p>
      </div>

      <div className="space-y-3">
        <button 
          className="w-full p-4 border rounded-lg hover:bg-gray-50"
          onClick={() => navigate('/orders')}
        >
          My Orders
        </button>
        <button 
          className="w-full p-4 border rounded-lg hover:bg-gray-50"
          onClick={() => navigate('/wishlist')}
        >
          My Wishlist
        </button>
        <button 
          className="w-full bg-red-500 text-white p-4 rounded-lg font-bold hover:bg-red-600"
          onClick={logout}
        >
          Logout
        </button>
      </div>
    </div>
  );
}
