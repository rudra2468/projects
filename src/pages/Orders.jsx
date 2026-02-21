import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

export default function Orders() {
  const { auth } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.isAuthenticated) {
      navigate('/login');
      return;
    }
    
    // 🔥 FETCH ORDERS FROM MONGODB BY USER ID
    fetchCustomerOrders();
  }, [auth.isAuthenticated, navigate]);

  const fetchCustomerOrders = async () => {
    try {
      setLoading(true);
      // 🔥 GET ORDERS WHERE userId matches logged-in user
      const response = await fetch(`/api/orders?userId=${auth.user.id}`);
      const data = await response.json();
      setOrders(data);
    } catch (error) {
      console.error('Orders fetch failed:', error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  if (!auth.isAuthenticated) return null;

  if (loading) {
    return (
      <div className="p-4 pt-20 flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading your orders...</div>
      </div>
    );
  }

  return (
    <div className="p-4 pt-4 space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Your Orders</h1>
        <button 
          onClick={() => navigate('/shop')}
          className="bg-indigo-500 text-white px-6 py-2 rounded-xl font-medium hover:bg-indigo-600"
        >
          Continue Shopping
        </button>
      </div>
      
      {orders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm border">
          <div className="text-6xl mb-4">📦</div>
          <p className="text-2xl font-semibold text-gray-700 mb-2">No orders yet</p>
          <p className="text-gray-500 mb-8">Your beautiful jewellery orders will appear here</p>
          <a 
            href="/shop" 
            className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-8 py-3 rounded-2xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all"
          >
            Start Shopping ✨
          </a>
        </div>
      ) : (
        <div className="grid gap-6">
          {orders.map(order => (
            <div key={order.id} className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
              {/* Order Header */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 pb-6 border-b border-gray-100">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-1">Order #{order.id}</h3>
                  <p className="text-gray-500">
                    Placed on {new Date(order.date).toLocaleDateString('en-IN')} | 
                    {new Date(order.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                  order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                  order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                  order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {order.status.toUpperCase()}
                </span>
              </div>

              {/* Items */}
              <div className="mb-6">
                <h4 className="font-semibold text-lg mb-4 text-gray-900">Items Ordered</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {order.items.map(item => (
                    <div key={item.id} className="flex items-center space-x-3 p-4 bg-gray-50 rounded-xl">
                      <img 
                        src={item.images?.[0] || 'https://via.placeholder.com/60?text=?'} 
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-gray-900 truncate">{item.name}</p>
                        <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                        <p className="font-semibold text-indigo-600">₹{(item.price * item.quantity).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Address */}
              {order.shippingAddress && (
                <div className="mb-6 p-4 bg-indigo-50 rounded-xl">
                  <h4 className="font-semibold text-lg mb-3 text-indigo-900">Delivery Address</h4>
                  <div className="text-sm space-y-1">
                    <p className="font-semibold">{order.shippingAddress.name}</p>
                    <p>{order.shippingAddress.phone}</p>
                    <p>{order.shippingAddress.address}</p>
                    <p className="text-indigo-600">{order.shippingAddress.city} - {order.shippingAddress.pincode}</p>
                  </div>
                </div>
              )}

              {/* Total */}
              <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                <span className="text-2xl font-bold text-gray-900">Total Amount:</span>
                <span className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  ₹{order.total.toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
