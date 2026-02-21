import { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import { useNavigate } from 'react-router-dom';
import api from '../api';  // 🔥 LIVE DATA

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        setLoading(true);
        const { data } = await api.getProducts();  // 🔥 MONGODB
        setFeaturedProducts(data.slice(0, 4));     // Top 4 newest
      } catch (error) {
        console.error('API failed, using local:', error);
        const saved = localStorage.getItem('airawat-products');
        const allProducts = saved ? JSON.parse(saved) : [];
        setFeaturedProducts(allProducts.slice(0, 4));
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  return (
    <div className="p-4 pt-4 space-y-6">
      <div className="text-center py-12 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl text-white">
        <h1 className="text-3xl font-bold mb-2">Welcome to Airawat</h1>
        <p className="text-lg opacity-90">Premium Imitation Jewelry</p>
      </div>

      <section>
        <h2 className="text-xl font-bold mb-4">Featured Products</h2>
        {loading ? (
          <div className="grid grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse bg-gray-200 h-64 rounded-xl"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
            {featuredProducts.length === 0 && (
              <div className="text-center py-12 col-span-2">
                <p className="text-gray-500 text-lg">No featured products yet</p>
                <p className="text-sm text-gray-400 mt-2">Add products from Admin panel</p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
