import { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);  // ✅ Already correct
  const navigate = useNavigate();

  useEffect(() => {
    // Load from localStorage first, fallback to JSON
    const saved = localStorage.getItem('airawat-products');
    const allProducts = saved ? JSON.parse(saved) : [];
    setFeaturedProducts(allProducts.slice(0, 4)); // First 4 products
  }, []);

  return (
    <div className="p-4 pt-4 space-y-6">
      <div className="text-center py-12 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl text-white">
        <h1 className="text-3xl font-bold mb-2">Welcome to Airawat</h1>
        <p className="text-lg opacity-90">Premium Imitation Jewelry</p>
      </div>

      <section>
        <h2 className="text-xl font-bold mb-4">Featured Products</h2>
        <div className="grid grid-cols-2 gap-4">
          {featuredProducts.map((product) => (  // ← CHANGE: featuredProducts NOT products
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        {featuredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No featured products available</p>
          </div>
        )}
      </section>
    </div>
  );
}
