import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { WishlistProvider } from './contexts/WishlistContext';
import { ProductsProvider } from './contexts/ProductsContext';
import { AdminProvider } from './contexts/AdminContext';  // ← ADMIN
import BottomNav from './components/BottomNav';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import AdminLayout from './components/AdminLayout';     // ← ADMIN
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Wishlist from './pages/Wishlist';
import AdminLogin from './pages/admin/Login';          // ← ADMIN
import AdminProducts from './pages/admin/Products';    // ← ADMIN
import AdminOrders from './pages/admin/Orders';        // ← ADMIN (create empty for now)
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AdminProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <ProductsProvider>
              <Router>
                <ScrollToTop />
                <div className="min-h-screen flex flex-col">
                  <Navbar />
                  <main className="flex-1 pt-20 md:pt-12 pb-20">
                    <Routes>
                      {/* CUSTOMER ROUTES - PUBLIC */}
                      <Route path="/" element={<Home />} />
                      <Route path="/shop" element={<Shop />} />
                      <Route path="/product/:id" element={<ProductDetail />} />
                      <Route path="/cart" element={<Cart />} />
                      <Route path="/checkout" element={<Checkout />} />
                      <Route path="/orders" element={<Orders />} />
                      <Route path="/orders/:id" element={<OrderDetail />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />
                      <Route path="/profile" element={<Profile />} />
                      <Route path="/wishlist" element={<Wishlist />} />

                      {/* 🔥 ADMIN ROUTES - PROTECTED */}
                      <Route path="/admin" element={<Navigate to="/admin/login" />} />
                      <Route path="/admin/login" element={<AdminLogin />} />
                      
                      {/* 🔥 PROTECTED ADMIN PAGES */}
                      <Route path="/admin/products" element={
                        <ProtectedRoute adminOnly={true}>
                          <AdminLayout>
                            <AdminProducts />
                          </AdminLayout>
                        </ProtectedRoute>
                      } />
                      <Route path="/admin/orders" element={
                        <ProtectedRoute adminOnly={true}>
                          <AdminLayout>
                            <AdminOrders />
                          </AdminLayout>
                        </ProtectedRoute>
                      } />
                    </Routes>
                  </main>
                  <BottomNav />
                  <Footer />
                </div>
              </Router>
            </ProductsProvider>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </AdminProvider>
  );
}
export default App;
