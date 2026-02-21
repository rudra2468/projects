import { useState, useEffect } from 'react';
import { useWishlist } from '../contexts/WishlistContext';
import { useCart } from '../contexts/CartContext';
import { useNavigate } from 'react-router-dom';

export default function Wishlist() {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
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
    if (wishlist.length > 0) fetchStock();
  }, [wishlist]);

  const handleMoveToCart = (product) => {
    addToCart(product);
    removeFromWishlist(product.id);
  };

  if (wishlist.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-20 px-4 sm:px-6">
        <div className="max-w-md mx-auto text-center">
          <div className="w-20 h-20 bg-gray-200 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Your Wishlist is Empty</h1>
          <p className="text-gray-600 mb-8">Save items you love for later</p>
          <button 
            onClick={() => navigate('/shop')}
            className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
          >
            Start Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Wishlist
          </h1>
          <p className="text-xl text-gray-600">{wishlist.length} items</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlist.map((product) => {
            const stock = productsStock[product.id] || 999;
            const isOutOfStock = stock === 0;
            
            return (
              <div key={product.id} className="bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="mb-4">
                  <img 
                    src={product.images?.[0] || 'https://via.placeholder.com/200x200?text=?'} 
                    alt={product.name}
                    className="w-full h-48 object-cover rounded-xl"
                  />
                  {stock !== undefined && stock < 5 && (
                    <div className="absolute top-3 right-3 bg-yellow-100 text-yellow-800 px-2 py-1 rounded-lg text-xs font-medium">
                      Only {stock} left
                    </div>
                  )}
                </div>
                
                <h3 className="font-semibold text-gray-900 text-lg mb-2 line-clamp-2 leading-tight">
                  {product.name}
                </h3>
                
                <p className="text-2xl font-bold text-indigo-600 mb-6">
                  ₹{product.price.toLocaleString()}
                </p>

                <div className="space-y-3">
                  <button 
                    onClick={() => handleMoveToCart(product)}
                    disabled={isOutOfStock}
                    className="w-full bg-indigo-600 text-white py-3 px-4 rounded-xl font-semibold text-sm hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1 4h10l-1-4" />
                    </svg>
                    <span>Add to Cart</span>
                  </button>

                  <div className="flex items-center justify-between">
                    <button 
                      onClick={() => navigate(`/product/${product.id}`)}  // 🔥 FIXED!
                      className="text-indigo-600 hover:text-indigo-700 text-sm font-medium hover:underline flex items-center space-x-1"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14" />
                      </svg>
                      <span>View</span>
                    </button>
                    
                    <button 
                      onClick={() => {
                        if (confirm('Remove from wishlist?')) {
                          removeFromWishlist(product.id);
                        }
                      }}
                      className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remove from wishlist"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
