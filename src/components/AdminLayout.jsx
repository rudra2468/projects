import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';  // 🔥 FIXED: useAuth
import { useNavigate } from 'react-router-dom';
import { XMarkIcon, Bars3Icon } from '@heroicons/react/24/outline';

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { auth, logout } = useAuth();  // 🔥 FIXED: auth + logout
  const navigate = useNavigate();

  // 🔥 FIXED: Use REAL AuthContext
  if (!auth.isAuthenticated || auth.user?.role !== 'admin') {
    navigate('/admin/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Top Bar */}
      <div className="lg:hidden bg-white shadow-sm border-b p-4 flex items-center justify-between">
        <button 
          onClick={() => setSidebarOpen(true)}
          className="p-2 rounded-lg hover:bg-gray-100"
        >
          <Bars3Icon className="w-6 h-6 text-gray-700" />
        </button>
        <h1 className="text-xl font-bold text-gray-900">Airawat Admin</h1>
        <div className="flex items-center space-x-4">
          <button 
            onClick={logout}  // 🔥 FIXED: logout
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 text-sm"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Desktop Top Bar */}
      <div className="hidden lg:flex bg-white shadow-sm border-b p-4 items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Airawat Admin</h1>
        <div className="flex items-center space-x-4">
          <span className="text-gray-700">Welcome, {auth.user?.name || 'Admin'}</span>
          <button 
            onClick={logout}  // 🔥 FIXED: logout
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed lg:static z-50 top-0 left-0 h-full w-64 bg-white border-r shadow-lg transform transition-transform lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0`}>
        <div className="p-4 border-b lg:hidden">
          <button 
            onClick={() => setSidebarOpen(false)}
            className="p-2 rounded-lg hover:bg-gray-100 ml-auto block"
          >
            <XMarkIcon className="w-6 h-6 text-gray-700" />
          </button>
        </div>
        <nav className="p-6 space-y-2">
          <a 
            href="/admin/products" 
            className="block py-3 px-4 rounded-xl hover:bg-indigo-50 border-l-4 border-indigo-500 bg-indigo-50 font-medium"
          >
            Products
          </a>
          <a 
            href="/admin/orders" 
            className="block py-3 px-4 rounded-xl hover:bg-gray-100 font-medium"
          >
            Orders
          </a>
        </nav>
      </div>

      {/* Main Content - AdminProducts renders here */}
      <main className="lg:ml-64 p-4 md:p-8 lg:pb-8 overflow-auto flex-1">
        {children}
      </main>
    </div>
  );
}
