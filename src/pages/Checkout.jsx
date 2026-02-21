import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useNavigate } from 'react-router-dom';

export default function Checkout() {
  const { auth } = useAuth();
  const { cart, getCartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [showSavedAddresses, setShowSavedAddresses] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    name: auth.user?.name || '',
    phone: '',
    address: '',
    city: '',
    pincode: ''
  });

  // 🔥 VALIDATION FUNCTIONS
  const validatePhone = (phone) => /^[6-9]\d{9}$/.test(phone);
  const validatePincode = (pincode) => /^\d{6}$/.test(pincode);

  // 🔥 REAL-TIME FORM VALIDATION
  const isFormValid = formData.name.trim() && 
    formData.phone && validatePhone(formData.phone) &&
    formData.address.trim().length >= 10 &&
    formData.city.trim() && 
    formData.pincode && validatePincode(formData.pincode);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.phone || !validatePhone(formData.phone)) newErrors.phone = 'Enter valid 10-digit mobile (starts with 6-9)';
    if (!formData.address.trim() || formData.address.trim().length < 10) newErrors.address = 'Address must be at least 10 characters';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.pincode || !validatePincode(formData.pincode)) newErrors.pincode = 'Enter valid 6-digit pincode';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Load saved addresses
  useEffect(() => {
    if (auth.user?.id) {
      const saved = JSON.parse(localStorage.getItem(`addresses_${auth.user.id}`) || '[]');
      setSavedAddresses(saved);
    }
  }, [auth.user?.id]);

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
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!auth.isAuthenticated || cart.length === 0) {
    return null;
  }

  // 🔥 SAVE ADDRESS
  const saveAddress = (address) => {
    const addresses = JSON.parse(localStorage.getItem(`addresses_${auth.user.id}`) || '[]');
    const exists = addresses.find(a => 
      a.phone === address.phone && a.address === address.address && a.city === address.city
    );
    if (!exists) {
      addresses.unshift(address);
      if (addresses.length > 5) addresses.pop();
      localStorage.setItem(`addresses_${auth.user.id}`, JSON.stringify(addresses));
      setSavedAddresses(addresses);
      alert('✅ Address saved for future orders!');
    }
  };

  // 🔥 STOCK MANAGEMENT + ORDER
  const handleOrder = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      alert('Please fix the errors above');
      return;
    }

    setLoading(true);
    
    try {
      // 🔥 STEP 1: CHECK STOCK AVAILABILITY
      const stockResponse = await fetch('/api/products');
      const allProducts = await stockResponse.json();
      
      for (const cartItem of cart) {
        const product = allProducts.find(p => p.id === cartItem.id);
        if (!product || (product.stock === undefined || product.stock < cartItem.quantity)) {
          alert(`❌ Insufficient stock for ${cartItem.name}\nAvailable: ${product?.stock || 0}`);
          setLoading(false);
          return;
        }
      }
      
      // 🔥 STEP 2: CREATE ORDER
      const orderData = {
        id: Date.now(),
        userId: auth.user.id,
        items: [...cart],
        total: getCartTotal(),
        status: 'pending',
        shippingAddress: formData,
        date: new Date().toISOString()
      };
      
      const orderResponse = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });

      if (!orderResponse.ok) throw new Error('Order creation failed');

      // 🔥 STEP 3: REDUCE STOCK FOR ALL ITEMS
      for (const cartItem of cart) {
        const productResponse = await fetch(`/api/products/${cartItem.id}`);
        const product = await productResponse.json();
        const newStock = (product.stock || 0) - cartItem.quantity;
        
        await fetch(`/api/products/${cartItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stock: newStock })
        });
      }

      saveAddress(formData);
      clearCart();
      alert(`✅ Order #${orderData.id} placed successfully!\nStock updated for all items.`);
      navigate('/orders');
      
    } catch (error) {
      console.error('Order error:', error);
      alert('❌ Order failed - please try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 pt-4 max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 text-center">Checkout</h1>
      
      {/* Order Summary */}
      <div className="bg-indigo-50 p-6 rounded-2xl border-2 border-indigo-100">
        <h2 className="font-bold text-xl mb-6 text-indigo-900">Order Summary</h2>
        <div className="space-y-3">
          {cart.map(item => (
            <div key={item.id} className="flex justify-between py-3 border-b border-indigo-100 last:border-b-0">
              <div>
                <span className="font-semibold">{item.name}</span>
                <span className="block text-sm text-gray-600">×{item.quantity}</span>
              </div>
              <span className="font-bold text-lg text-indigo-600">
                ₹{(item.price * item.quantity).toLocaleString()}
              </span>
            </div>
          ))}
          <div className="flex justify-between pt-4 border-t-2 border-indigo-200">
            <span className="text-2xl font-bold text-gray-900">TOTAL:</span>
            <span className="text-2xl font-bold text-indigo-600">
              ₹{getCartTotal().toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* 🔥 SAVED ADDRESSES WITH DELETE */}
      {savedAddresses.length > 0 && (
        <div className="bg-green-50 p-6 rounded-2xl border-2 border-green-200">
          <button
            onClick={() => setShowSavedAddresses(!showSavedAddresses)}
            className="flex items-center gap-2 text-green-800 font-semibold mb-4 hover:text-green-900"
          >
            {showSavedAddresses ? '✕ Hide' : '📍 Use Saved Address'} ({savedAddresses.length})
          </button>
          {showSavedAddresses && (
            <div className="grid md:grid-cols-2 gap-3 max-h-48 overflow-y-auto p-3 bg-white rounded-xl">
              {savedAddresses.map((addr, index) => (
                <div key={index} className="relative group">
                  <div
                    onClick={() => {
                      setFormData(addr);
                      setShowSavedAddresses(false);
                      setErrors({});
                    }}
                    className="p-4 border rounded-xl hover:shadow-md cursor-pointer transition-all hover:border-green-400 hover:scale-[1.02]"
                  >
                    <p className="font-semibold text-sm">{addr.name}</p>
                    <p className="text-xs text-gray-600">{addr.phone}</p>
                    <p className="text-xs line-clamp-1">{addr.address}</p>
                    <p className="text-xs font-medium text-green-700">{addr.city}-{addr.pincode}</p>
                  </div>
                  
                  {/* 🔥 DELETE BUTTON */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Delete "${addr.name}" address?`)) {
                        const newAddresses = savedAddresses.filter((_, i) => i !== index);
                        localStorage.setItem(`addresses_${auth.user.id}`, JSON.stringify(newAddresses));
                        setSavedAddresses(newAddresses);
                        if (JSON.stringify(formData) === JSON.stringify(addr)) {
                          setFormData({ name: '', phone: '', address: '', city: '', pincode: '' });
                        }
                        alert('🗑️ Address deleted!');
                      }
                    }}
                    className="absolute -top-2 -right-2 bg-red-500 text-white w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600 shadow-lg"
                    title="Delete address"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Shipping Form */}
      <form onSubmit={handleOrder} className="bg-white p-8 rounded-2xl shadow-xl space-y-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Delivery Details</h2>
        
        {/* Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name *</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            className={`w-full p-4 border rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all ${
              errors.name ? 'border-red-300 ring-2 ring-red-200 focus:ring-red-500' : 'border-gray-300'
            }`}
            placeholder="John Doe"
            disabled={loading}
          />
          {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number *</label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => handleInputChange('phone', e.target.value.replace(/\D/g, '').slice(0,10))}
            maxLength={10}
            className={`w-full p-4 border rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all ${
              errors.phone ? 'border-red-300 ring-2 ring-red-200 focus:ring-red-500' : 'border-gray-300'
            }`}
            placeholder="9876543210"
            disabled={loading}
          />
          {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* City */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">City *</label>
            <input
              type="text"
              value={formData.city}
              onChange={(e) => handleInputChange('city', e.target.value)}
              className={`w-full p-4 border rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all ${
                errors.city ? 'border-red-300 ring-2 ring-red-200 focus:ring-red-500' : 'border-gray-300'
              }`}
              placeholder="Mumbai"
              disabled={loading}
            />
            {errors.city && <p className="mt-1 text-sm text-red-600">{errors.city}</p>}
          </div>

          {/* Pincode */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Pincode *</label>
            <input
              type="text"
              value={formData.pincode}
              onChange={(e) => handleInputChange('pincode', e.target.value.replace(/\D/g, '').slice(0,6))}
              maxLength={6}
              className={`w-full p-4 border rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all ${
                errors.pincode ? 'border-red-300 ring-2 ring-red-200 focus:ring-red-500' : 'border-gray-300'
              }`}
              placeholder="400001"
              disabled={loading}
            />
            {errors.pincode && <p className="mt-1 text-sm text-red-600">{errors.pincode}</p>}
          </div>
        </div>

        {/* Address - WITH CHARACTER REQUIREMENT BADGE */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-semibold text-gray-700">Full Address *</label>
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
              Min 10 chars
            </span>
          </div>
          <textarea
            value={formData.address}
            onChange={(e) => handleInputChange('address', e.target.value)}
            className={`w-full p-4 border rounded-xl focus:ring-2 focus:ring-indigo-500 resize-vertical transition-all ${
              errors.address ? 'border-red-300 ring-2 ring-red-200 focus:ring-red-500' : 'border-gray-300'
            }`}
            rows="4"
            placeholder="House no 123, Street name, Area/Landmark (min 10 characters required)"
            disabled={loading}
          />
          {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address}</p>}
        </div>
        
        <button 
          type="submit"
          disabled={!isFormValid || loading}
          className={`w-full py-4 rounded-2xl font-bold text-xl shadow-lg transition-all flex items-center justify-center space-x-2 ${
            isFormValid && !loading 
              ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-xl hover:-translate-y-0.5 hover:from-indigo-700 hover:to-purple-700 cursor-pointer' 
              : 'bg-gray-400 text-gray-600 cursor-not-allowed'
          }`}
        >
          {loading ? (
            <>
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Processing...</span>
            </>
          ) : (
            <>
              🚀 Place Order 
              <span className="text-lg">₹{getCartTotal().toLocaleString()}</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
