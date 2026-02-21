import { useState, useEffect } from 'react';
import productsData from '../../data/products.json';
import { useNavigate } from 'react-router-dom';
import api from "../../api";  

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    price: '',
    category: 'Earrings',
    stock: '',
    description: '',
    images: ['']
  });
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // 🔥 API INTEGRATION - Fetch LIVE products
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data } = await api.getProducts();
      setProducts(data);
    } catch (error) {
      console.error('API failed, using local fallback:', error);
      const saved = localStorage.getItem('airawat-products');
      setProducts(saved ? JSON.parse(saved) : productsData);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 SAVE/UPDATE via API (REMOVED localStorage)
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingId) {
        // UPDATE existing product
        await api.updateProduct(editingId, {
          ...formData,
          id: editingId,
          price: parseInt(formData.price),
          stock: parseInt(formData.stock)
        });
      } else {
        // CREATE new product
        const newProduct = {
          ...formData,
          id: Date.now(),
          price: parseInt(formData.price),
          stock: parseInt(formData.stock)
        };
        await api.createProduct(newProduct);
      }
      
      // Refresh from API
      await fetchProducts();
      
      // Reset form
      setFormData({
        id: '',
        name: '',
        price: '',
        category: 'Earrings',
        stock: '',
        description: '',
        images: ['']
      });
      setEditingId(null);
      
      console.log('✅ Product saved to MongoDB!');
    } catch (error) {
      console.error('❌ Save failed:', error);
      alert('Save failed - Is backend running on localhost:5000?');
    }
  };

  // Cloudinary upload (UNCHANGED - Perfect!)
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setFormData(prev => ({...prev, images: ['']}));
    setUploading(true);
    
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('file', file);
      formDataToSend.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);
      
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: 'POST', body: formDataToSend }
      );
      
      const data = await response.json();
      setFormData(prev => ({ ...prev, images: [data.secure_url] }));
      console.log('✅ Image uploaded:', data.secure_url);
    } catch (error) {
      console.error('❌ Upload failed:', error);
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  // Edit (UNCHANGED)
  const handleEdit = (product) => {
    setFormData(product);
    setEditingId(product.id);
  };

  // 🔥 DELETE via API
  const handleDelete = async (id) => {
    if (confirm('Delete this product permanently from database?')) {
      try {
        await api.deleteProduct(id);
        await fetchProducts(); // Refresh from API
        console.log('✅ Product deleted from MongoDB!');
      } catch (error) {
        console.error('❌ Delete failed:', error);
        alert('Delete failed - Backend error');
      }
    }
  };

  const filteredProducts = products.filter(product =>
    product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg font-semibold text-gray-600">Loading products from database...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2 sm:mb-4">
            Manage Products
          </h1>
          <p className="text-sm sm:text-lg lg:text-xl text-gray-600 max-w-md sm:max-w-2xl mx-auto px-4">
            LIVE data sync with MongoDB ↔ All pages
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8">
          {/* Form Column */}
          <div className="xl:col-span-2 bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-4 sm:p-6 lg:p-8">
            <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                {/* Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Product Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-xl sm:rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 shadow-sm text-sm sm:text-base"
                    placeholder="Ex: Gold Plated Hoop Earrings"
                    required
                  />
                </div>

                {/* Price */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-xl sm:rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 shadow-sm text-sm sm:text-base"
                    placeholder="1500"
                    required
                  />
                </div>

                {/* Stock */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({...formData, stock: e.target.value})}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-xl sm:rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 shadow-sm text-sm sm:text-base"
                    placeholder="25"
                    required
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-xl sm:rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 shadow-sm text-sm sm:text-base"
                  >
                    <option value="Earrings">Earrings</option>
                    <option value="Necklace">Necklace</option>
                    <option value="Bracelet">Bracelet</option>
                    <option value="Ring">Ring</option>
                    <option value="Anklet">Anklet</option>
                    <option value="Pendant">Pendant</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-xl sm:rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 shadow-sm resize-vertical text-sm sm:text-base"
                  placeholder="Describe the product features, materials, and highlights..."
                  required
                />
              </div>

              {/* IMAGE UPLOAD */}
              <div className="space-y-4">
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Product Images
                </label>
                
                {formData.images[0] && formData.images[0] !== '' && (
                  <div className="relative p-4 sm:p-6 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl sm:rounded-2xl border-2 border-dashed border-indigo-200 shadow-lg max-w-sm mx-auto">
                    <img 
                      src={formData.images[0]} 
                      alt="Preview" 
                      className="w-32 sm:w-48 h-32 sm:h-48 object-cover rounded-lg sm:rounded-xl mx-auto shadow-2xl"
                    />
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, images: ['']})}
                      className="absolute -top-2 -right-2 sm:-top-3 sm:-right-3 bg-red-500 text-white p-1.5 sm:p-2 rounded-full shadow-lg hover:bg-red-600 transition-colors text-xs sm:text-sm"
                    >
                      ✕
                    </button>
                  </div>
                )}
                
                <input
                  id="imageUpload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={uploading}
                />
                <label 
                  htmlFor="imageUpload"
                  className="block w-full p-6 sm:p-12 border-2 border-dashed border-gray-300 rounded-2xl sm:rounded-3xl text-center cursor-pointer transition-all duration-300 hover:border-indigo-500 hover:bg-indigo-50 hover:shadow-xl bg-gradient-to-br from-gray-50 to-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed max-w-sm mx-auto"
                >
                  {uploading ? (
                    <div className="space-y-2 sm:space-y-3">
                      <div className="w-10 sm:w-12 h-10 sm:h-12 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin mx-auto"></div>
                      <p className="font-semibold text-indigo-600 text-sm sm:text-base">Uploading...</p>
                    </div>
                  ) : (
                    <>
                      <div className="w-16 sm:w-20 h-16 sm:h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl sm:rounded-3xl flex items-center justify-center mx-auto mb-4 sm:mb-6 text-white font-bold text-2xl sm:text-3xl shadow-2xl">
                        📸
                      </div>
                      <div className="space-y-1">
                        <p className="font-bold text-lg sm:text-xl text-gray-900">Click to upload</p>
                        <p className="text-xs sm:text-sm text-gray-500">JPG, PNG (Max 10MB)</p>
                      </div>
                    </>
                  )}
                </label>
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 sm:py-4 px-6 sm:px-8 rounded-2xl sm:rounded-3xl text-lg sm:text-xl font-bold shadow-2xl hover:from-indigo-700 hover:to-purple-700 transform hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {editingId ? '🔄 Update Product' : '➕ Add New Product'}
              </button>
            </form>
          </div>

          {/* Products List */}
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-4 sm:p-6 lg:p-8">
            <div className="mb-4 sm:mb-6">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products..."
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-xl sm:rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm text-sm sm:text-base"
              />
            </div>

            <div className="space-y-3 sm:space-y-4 max-h-80 sm:max-h-96 lg:max-h-[500px] overflow-y-auto">
              {filteredProducts.length === 0 ? (
                <div className="text-center py-8 sm:py-12 text-gray-500 px-4">
                  <p className="text-sm sm:text-base">
                    {searchTerm ? 'No products found' : 'No products in database. Add your first product!'}
                  </p>
                </div>
              ) : (
                filteredProducts.map((product) => (
                  <div key={product.id} className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-indigo-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                      <img
                        src={product.images?.[0] || 'https://via.placeholder.com/80?text=No+Image'}
                        alt={product.name}
                        className="w-20 h-20 sm:w-16 sm:h-16 lg:w-20 lg:h-20 object-cover rounded-lg sm:rounded-xl shadow-lg flex-shrink-0 mx-auto sm:mx-0"
                      />
                      <div className="flex-1 min-w-0 text-center sm:text-left">
                        <h3 className="font-bold text-base sm:text-lg text-gray-900 truncate">{product.name}</h3>
                        <p className="text-xl sm:text-2xl font-bold text-indigo-600 mt-1">₹{product.price}</p>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-xs sm:text-sm text-gray-600 mt-2">
                          <span>{product.stock} in stock</span>
                          <span className="capitalize">{product.category}</span>
                        </div>
                      </div>
                      <div className="flex gap-2 justify-center sm:justify-end pt-2 sm:pt-0">
                        <button
                          onClick={() => handleEdit(product)}
                          className="p-2 sm:p-2.5 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-lg sm:rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11"
                          title="Edit"
                        >
                          <span className="text-lg sm:text-xl">✏️</span>
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-2 sm:p-2.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg sm:rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11"
                          title="Delete"
                        >
                          <span className="text-lg sm:text-xl">🗑️</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
