import { useState, useEffect } from 'react';  // ← ADD useEffect
import ProductCard from '../components/ProductCard';  // ← REMOVE products import

export default function Shop() {
  const [products, setProducts] = useState([]);  // ← ADD state
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const categories = ['all', 'Earrings', 'Necklace', 'Bangles'];

  // ← ADD useEffect to load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('airawat-products');
    const allProducts = saved ? JSON.parse(saved) : [];
    setProducts(allProducts);
  }, []);

  const filteredProducts = products.filter(product => {  // ← Change from static import
    const matchesCategory = filterCategory === 'all' || product.category === filterCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="p-4 pt-4 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Shop All Products</h1>
        
        {/* Search */}
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      {/* Category Filter */}
      <div className="flex space-x-2 overflow-x-auto pb-2">
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setFilterCategory(category)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${
              filterCategory === category
                ? 'bg-indigo-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {category === 'all' ? 'All' : category}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      <div>
        <p className="text-gray-500 mb-4">{filteredProducts.length} products found</p>
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No products found</p>
          </div>
        )}
      </div>
    </div>
  );
}
