import { useState, useEffect } from 'react';
import { useCart } from '../contexts/CartContext';
import { useNavigate } from 'react-router-dom';

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, getCartTotal } = useCart();
  const navigate = useNavigate();
  const [productsStock, setProductsStock] = useState({});

  useEffect(() => {
    const fetchStock = async () => {
      try {
        const response = await fetch('/api/products');
        const products = await response.json();
        const stockMap = {};
        products.forEach(product => {
          stockMap[product.id] = product.stock || 999;
        });
        setProductsStock(stockMap);
      } catch (error) {
        console.error('Stock fetch failed:', error);
      }
    };
    fetchStock();
  }, []);

  const handleQuantityChange = (itemId, newQuantity) => {
    const stock = productsStock[itemId] || 999;
    if (newQuantity > stock) {
      alert(`⚠️ Only ${stock} items available!`);
      return;
    }
    if (newQuantity < 1) return;
    updateQuantity(itemId, newQuantity);
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-100 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-24 h-24 bg-gray-200 rounded-2xl mx-auto mb-8 p-6 shadow-lg">
            <svg className="w-12 h-12 text-gray-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1 4h10l-1-4M3 3l1.3 10.4" />
            </svg>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">Your Cart is Empty</h1>
          <p className="text-gray-500 mb-8 text-lg max-w-md mx-auto">Add some beautiful jewellery to get started ✨</p>
          <button 
            onClick={() => navigate('/')}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-3 rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            Shopping Cart
          </h1>
          <p className="text-lg sm:text-xl text-gray-600">{cart.length} {cart.length === 1 ? 'item' : 'items'}</p>
        </div>

        {/* Cart Items */}
        <div className="space-y-4 sm:space-y-6 mb-8 sm:mb-12">
          {cart.map((item) => {
            const stock = productsStock[item.id] || 999;
            const isLowStock = stock < 5;
            const isOutOfStock = stock === 0;
            
            return (
              <div key={item.id} className="bg-white/80 backdrop-blur-xl rounded-2xl p-4 sm:p-6 border border-white/50 shadow-lg hover:shadow-xl transition-all">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 items-start gap-4 sm:gap-6">
                  {/* Image */}
                  <div className="sm:col-span-1 lg:col-span-1">
                    <img 
                      src={item.images?.[0] || 'https://via.placeholder.com/150?text=No+Image'}
                      alt={item.name}
                      className="w-full h-32 sm:h-28 rounded-xl object-cover shadow-md"
                    />
                  </div>

                  {/* Product Info */}
                  <div className="sm:col-span-1 lg:col-span-2 space-y-2">
                    <h3 className="font-bold text-lg sm:text-xl text-gray-900 line-clamp-2 leading-tight">{item.name}</h3>
                    <div className="flex flex-wrap gap-2">
                      <span className="text-indigo-600 font-bold text-lg">₹{item.price.toLocaleString()}</span>
                      {stock !== undefined && (
                        <span className={`px-2 py-1 rounded-lg text-xs font-semibold ${
                          isOutOfStock ? 'bg-red-100 text-red-800' :
                          isLowStock ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {isOutOfStock ? 'Out of Stock' : `Stock: ${stock}`}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quantity & Price */}
                  <div className="flex flex-col sm:flex-row lg:flex-col gap-3 sm:gap-4 lg:gap-3 items-end sm:items-center lg:items-end">
                    {/* Quantity */}
                    <div className="flex items-center bg-white/90 p-2 rounded-xl shadow-sm border w-full sm:w-auto">
                      <button 
                        onClick={() => !isOutOfStock && handleQuantityChange(item.id, item.quantity - 1)}
                        disabled={isOutOfStock || item.quantity <= 1}
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold text-gray-600 hover:bg-gray-100 disabled:opacity-50 transition-colors flex-shrink-0"
                      >
                        −
                      </button>
                      <span className="w-12 text-center text-lg font-bold text-indigo-600 mx-3 sm:mx-4">
                        {item.quantity}
                      </span>
                      <button 
                        onClick={() => !isOutOfStock && handleQuantityChange(item.id, item.quantity + 1)}
                        disabled={isOutOfStock || item.quantity >= stock}
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold text-gray-600 hover:bg-gray-100 disabled:opacity-50 transition-colors flex-shrink-0"
                      >
                        +
                      </button>
                    </div>

                    {/* Stock Warning */}
                    {item.quantity > stock && (
                      <p className="text-red-600 text-sm font-semibold text-center w-full sm:w-auto">
                        ⚠️ Only {stock} left!
                      </p>
                    )}

                    {/* Item Total */}
                    <div className="text-right sm:text-left lg:text-right">
                      <p className="text-2xl font-bold text-indigo-600">
                        ₹{(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Remove Button */}
                  <div className="sm:col-span-2 lg:col-span-1 pt-2 sm:pt-0">
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-3 px-6 rounded-xl font-bold text-sm hover:from-red-600 hover:to-red-700 shadow-lg hover:shadow-xl transition-all flex items-center justify-center"
                    >
                      🗑️ Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Checkout Summary - FIXED HEIGHT */}
        <div className="bg-white/90 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl border border-white/50 max-w-2xl mx-auto">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Total:</h2>
                <p className="text-lg text-gray-600">{cart.length} items</p>
              </div>
              <div className="text-right">
                <p className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                  ₹{getCartTotal().toLocaleString()}
                </p>
                
              </div>
            </div>
            
            <button 
              onClick={() => navigate('/checkout')}
              className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white py-4 rounded-2xl font-bold text-lg shadow-2xl hover:shadow-3xl hover:-translate-y-1 transition-all flex items-center justify-center space-x-2"
            >
              <span>🚀 Proceed to Checkout</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </button>
            
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <button 
                onClick={() => navigate('/')}
                className="flex-1 bg-white text-indigo-600 py-3 px-6 rounded-xl font-semibold border-2 border-indigo-200 hover:bg-indigo-50 transition-all"
              >
                ← Continue Shopping
              </button>
              <button 
                onClick={() => {
                  if (confirm('Clear entire cart?')) {
                    cart.forEach(item => removeFromCart(item.id));
                  }
                }}
                className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 px-6 rounded-xl font-semibold hover:from-orange-600 hover:to-red-600 shadow-lg transition-all"
              >
                🗑️ Clear All
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
