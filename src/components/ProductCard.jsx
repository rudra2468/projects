import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';  // ← ADD THIS
import { useNavigate } from 'react-router-dom';
import { HeartIcon } from '@heroicons/react/24/outline';     // ← ADD THIS

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { toggleWishlist, wishlist } = useWishlist();          // ← ADD THIS
  const navigate = useNavigate();
  const isInWishlist = wishlist.some(item => item.id === product.id);  // ← ADD THIS

  const handleAddToCart = () => {
    addToCart(product);
    alert(`${product.name} added to cart!`);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-4 h-80 flex flex-col">
      <div className="flex-1 flex items-center justify-center bg-gray-50 rounded-lg mb-3 relative">
        <img src={product.images[0]} alt={product.name} className="w-32 h-32 object-cover rounded" />
        {/* Heart button in top-right corner */}
        <button 
          onClick={() => toggleWishlist(product)}
          className="absolute top-2 right-2 p-1.5 bg-white/90 rounded-full shadow-md hover:bg-white transition-all opacity-75 hover:opacity-100"
          title={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
        >
          <HeartIcon className={`w-5 h-5 ${isInWishlist ? 'fill-red-500 text-red-500' : 'text-gray-500'}`} />
        </button>
      </div>
      <h3 className="font-semibold text-gray-900 text-sm mb-1 truncate">{product.name}</h3>
      <p className="text-indigo-600 font-bold text-lg mb-3">₹{product.price}</p>
      <div className="flex space-x-2">
        <button 
          onClick={() => navigate(`/product/${product.id}`)}
          className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-full text-sm font-medium"
        >
          View
        </button>
        <button 
          onClick={handleAddToCart}
          className="flex-1 bg-indigo-500 text-white py-2 px-4 rounded-full text-sm font-medium"
        >
          Add
        </button>
      </div>
    </div>
  );
}
