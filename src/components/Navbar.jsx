import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';  // ← ADD THIS
import { ShoppingCartIcon, HeartIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const { auth, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { cart } = useCart();  // ← ADD THIS
  const cartLength = cart.reduce((sum, item) => sum + item.quantity, 0, 0);  // ← ADD THIS

  const navItems = [
    { path: '/', label: 'Home' },
    { path: '/shop', label: 'Shop' },
    { path: '/cart', label: 'Cart' },
    { path: '/profile', label: 'Profile' },
  ];

  return (
    <>
      {/* Mobile Navbar */}
      <nav className="md:hidden bg-white shadow-sm p-4 fixed top-0 left-0 right-0 z-50">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900 cursor-pointer" onClick={() => navigate('/')}>
            Airawat
          </h1>
          <div className="flex items-center space-x-4">
            {!auth.isAuthenticated ? (
              <button onClick={() => navigate('/login')} className="text-sm font-medium text-indigo-500">
                Login
              </button>
            ) : (
              <>
            <HeartIcon 
              className="w-6 h-6 text-gray-700 cursor-pointer hover:text-red-500" 
              onClick={() => navigate('/wishlist')} 
            />
            <div className="relative">
              <ShoppingCartIcon 
                className="w-6 h-6 text-gray-700 cursor-pointer hover:text-indigo-500" 
                onClick={() => navigate('/cart')} 
              />
              {cartLength > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                  {cartLength}
                </span>
              )}
            </div>
            </>
            )}
          </div>
        </div>
      </nav>

      {/* Desktop Navbar */}
      <nav className="hidden md:flex bg-white shadow-sm items-center justify-center fixed top-0 left-0 right-0 z-50 h-11 px-6">
        <div className="flex items-center w-full max-w-6xl">
          <h1 className="text-xl font-bold text-gray-900 cursor-pointer flex-shrink-0" onClick={() => navigate('/')}>
            Airawat
          </h1>
          
          <div className="flex mx-auto space-x-6 ml-12">
            {navItems.map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`px-3 py-1 text-sm font-medium rounded-full transition-all ${
                  location.pathname === item.path
                    ? 'bg-indigo-500 text-white shadow-sm'
                    : 'text-gray-600 hover:text-indigo-600 hover:bg-indigo-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          
          <div className="flex items-center space-x-2 ml-auto">
            {!auth.isAuthenticated ? (
              <>
                <button 
                  onClick={() => navigate('/login')}
                  className="px-4 py-1 text-sm font-medium text-indigo-500 hover:bg-indigo-50 rounded-full"
                >
                  Login
                </button>
                <button 
                  onClick={() => navigate('/register')}
                  className="px-4 py-1 bg-indigo-500 text-white text-sm font-medium rounded-full hover:bg-indigo-600"
                >
                  Register
                </button>
              </>
            ) : (
              <>
            <HeartIcon 
              className="w-5 h-5 text-gray-700 cursor-pointer hover:text-red-500" 
              onClick={() => navigate('/wishlist')} 
            />
            <div className="relative">
              <ShoppingCartIcon 
                className="w-5 h-5 text-gray-700 cursor-pointer hover:text-indigo-500" 
                onClick={() => navigate('/cart')} 
              />
              {cartLength > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center font-bold">
                  {cartLength}
                </span>
              )}
            </div>
             </>
            )}
          </div>
        </div>
      </nav>
    </>
  );
}
