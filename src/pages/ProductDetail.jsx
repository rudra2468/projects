import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { HeartIcon } from '@heroicons/react/24/outline';
import api from '../api';

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { toggleWishlist, wishlist } = useWishlist();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);  // 🔥 ADD
  
  const isInWishlist = wishlist.some(item => item.id === parseInt(id));

  // 🔥 ONLY THIS useEffect (DELETE the OLD localStorage one above)
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const { data } = await api.getProduct(id);  // SINGLE product by ID
        setProduct(data);
      } catch (error) {
        console.error('Product not found:', error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product);
    alert(`${product.name} added to cart!`);
  };

  if (loading) {
    return (
      <div className="p-4 pt-4 max-w-2xl mx-auto">
        <div className="text-center py-12">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p>Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="p-4 pt-4 max-w-2xl mx-auto">
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">Product not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 pt-4 max-w-2xl mx-auto">
      <button onClick={() => window.history.back()} className="mb-6 text-indigo-500 hover:underline flex items-center">
        ← Back
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Product Image with Heart */}
        <div className="relative">
          <img 
            src={product.images?.[0] || 'https://via.placeholder.com/400?text=No+Image'} 
            alt={product.name}
            className="w-full h-64 object-cover rounded-lg shadow-md"
          />
          <button 
            onClick={() => toggleWishlist(product)}
            className="absolute top-4 right-4 p-2 bg-white/90 rounded-full shadow-lg hover:bg-white transition-all"
            title={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
          >
            <HeartIcon className={`w-6 h-6 ${isInWishlist ? 'fill-red-500 text-red-500' : 'text-gray-500'}`} />
          </button>
        </div>

        {/* Product Info */}
        <div className="space-y-4">
          <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
          <p className="text-indigo-600 font-bold text-3xl">₹{product.price}</p>
          
          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold mb-2">Description:</h3>
            <p className="text-gray-700">{product.description}</p>
          </div>

          <div className="space-y-3">
            <p className="text-sm text-gray-500">In Stock: {product.stock} items</p>
            
            <div className="flex space-x-3">
              <button 
                onClick={handleAddToCart}
                className="flex-1 bg-indigo-500 text-white py-3 px-6 rounded-full font-bold text-lg hover:bg-indigo-600"
              >
                Add to Cart
              </button>
              <button className="p-3 bg-gray-200 rounded-full hover:bg-gray-300">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
