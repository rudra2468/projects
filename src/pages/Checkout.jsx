import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useNavigate } from 'react-router-dom';

export default function Checkout() {
  const { auth } = useAuth();
  const { cart, getCartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(true);

  // Check auth AFTER component mounts
  useEffect(() => {
    if (!auth.isAuthenticated) {
      setTimeout(() => navigate('/login'), 100);
    } else {
      setLoading(false);
    }
  }, [auth.isAuthenticated, navigate]);

  if (loading) {
    return (
      <div className="p-4 pt-20 flex items-center justify-center h-64">
        <div>Loading...</div>
      </div>
    );
  }

  if (!auth.isAuthenticated || cart.length === 0) {
    return null;
  }

  const handleOrder = (e) => {
    e.preventDefault();
    
    const order = {
      id: Date.now(),
      userId: auth.user.id,
      items: [...cart], // Copy cart
      total: getCartTotal(),
      address,
      date: new Date().toISOString(),
      status: 'pending'
    };
    
    const orders = JSON.parse(localStorage.getItem('airawat-orders') || '[]');
    orders.unshift(order);
    localStorage.setItem('airawat-orders', JSON.stringify(orders));
    
    clearCart();
    alert(`Order placed successfully! Order ID: #${order.id}`);
    navigate('/orders');
  };

  return (
    <div className="p-4 pt-4 max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
      
      <div className="bg-gray-50 p-6 rounded-lg">
        <h2 className="font-bold text-lg mb-4">Order Summary</h2>
        {cart.map(item => (
          <div key={item.id} className="flex justify-between py-2 border-b">
            <span>{item.name} (x{item.quantity})</span>
            <span>₹{(item.price * item.quantity).toLocaleString()}</span>
          </div>
        ))}
        <div className="flex justify-between text-xl font-bold pt-4">
          <span>Total:</span>
          <span>₹{getCartTotal().toLocaleString()}</span>
        </div>
      </div>

      <form onSubmit={handleOrder} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Delivery Address *</label>
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter full address (street, city, pincode)"
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            rows="3"
            required
          />
        </div>
        
        <button 
          type="submit"
          className="w-full bg-green-500 text-white py-4 rounded-full font-bold text-lg hover:bg-green-600 disabled:opacity-50"
          disabled={!address.trim()}
        >
          Place Order - ₹{getCartTotal().toLocaleString()}
        </button>
      </form>
    </div>
  );
}
