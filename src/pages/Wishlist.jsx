import { useWishlist } from '../contexts/WishlistContext';
import { useCart } from '../contexts/CartContext';
import products from '../data/products.json';
import { useNavigate } from 'react-router-dom';

export default function Wishlist() {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  // Get full product data for wishlist items
  const wishlistProducts = wishlist.map(item => 
    products.find(p => p.id === item.id) || item
  );

  return (
    <div className="p-4 pt-4 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">
        Wishlist ({wishlistProducts.length})
      </h1>
      
      {wishlistProducts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg mb-4">Your wishlist is empty</p>
          <button 
            onClick={() => navigate('/shop')}
            className="bg-indigo-500 text-white px-8 py-3 rounded-full font-medium"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {wishlistProducts.map((product) => (
            <div key={product.id} className="bg-white border rounded-lg p-4">
              <div className="flex-1 flex items-center justify-center bg-gray-50 rounded-lg mb-3">
                <img 
                  src={product.images?.[0] || 'https://via.placeholder.com/96x96?text=?'} 
                  alt={product.name}
                  className="w-24 h-24 object-cover rounded"
                />
              </div>
              <h3 className="font-semibold text-gray-900 text-sm mb-2 truncate">{product.name}</h3>
              <p className="text-indigo-600 font-bold text-lg mb-4">₹{product.price}</p>
              <div className="flex space-x-2">
                <button 
                  onClick={() => {
                    addToCart(product);
                    removeFromWishlist(product.id);
                    alert(`${product.name} moved to cart!`);
                  }}
                  className="flex-1 bg-green-500 text-white py-2 px-4 rounded text-sm font-medium hover:bg-green-600"
                >
                  Move to Cart
                </button>
                <button 
                  onClick={() => removeFromWishlist(product.id)}
                  className="p-2 text-red-500 hover:text-red-700"
                  title="Remove from wishlist"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
