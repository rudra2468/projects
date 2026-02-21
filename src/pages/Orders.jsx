import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

export default function Orders() {
  const { auth } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!auth.isAuthenticated) {
      navigate('/login');
      return;
    }
    
    const savedOrders = JSON.parse(localStorage.getItem('airawat-orders') || '[]');
    setOrders(savedOrders);
  }, [auth, navigate]);

  if (!auth.isAuthenticated) return null;

  return (
    <div className="p-4 pt-4 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Your Orders</h1>
      
      {orders.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg mb-4">No orders yet</p>
          <a href="/shop" className="bg-indigo-500 text-white px-8 py-3 rounded-full font-medium">
            Start Shopping
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white border rounded-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold">Order #{order.id}</h3>
                  <p className="text-gray-500">Placed on {new Date(order.date).toLocaleDateString()}</p>
                </div>
                <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                  {order.status.toUpperCase()}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                {order.items.map(item => (
                  <div key={item.id}>{item.name} (x{item.quantity})</div>
                ))}
              </div>
              <div className="flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span>₹{order.total.toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
