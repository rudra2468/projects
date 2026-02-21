import { createContext, useContext, useState, useEffect } from 'react';
import products from '../data/products.json';

const ProductsContext = createContext();

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ category: 'all', search: '' });

  useEffect(() => {
    setProducts(products);
    setLoading(false);
  }, []);

  const filteredProducts = products.filter(product => {
    const matchesCategory = filters.category === 'all' || product.category === filters.category;
    const matchesSearch = product.name.toLowerCase().includes(filters.search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <ProductsContext.Provider value={{
      products: filteredProducts,
      loading,
      setFilters,
      filters
    }}>
      {children}
    </ProductsContext.Provider>
  );
}

export const useProducts = () => useContext(ProductsContext);
