import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Mock login (replace with real API later)
    setTimeout(() => {
      login({
        id: 1,
        name: 'John Doe',
        email: formData.email
      });
      setLoading(false);
      navigate('/');
    }, 1000);
  };

  return (
    <div className="p-4 pt-20 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-8 text-center">Login</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            required
          />
        </div>
        <div>
          <input
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            required
          />
        </div>
        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-indigo-500 text-white py-3 rounded-full font-bold disabled:opacity-50"
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <p className="text-center mt-6">
        Don't have account?{' '}
        <a href="/register" className="text-indigo-500 font-medium">Register</a>
      </p>
    </div>
  );
}
