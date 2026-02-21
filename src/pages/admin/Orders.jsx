import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilters, setStatusFilters] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const { data } = await api.getOrders();
      setOrders(data);
    } catch (error) {
      console.error('Orders fetch failed:', error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.updateOrder(orderId, { status: newStatus });
      await fetchOrders();
      console.log(`✅ Order ${orderId} updated to ${newStatus}`);
    } catch (error) {
      console.error('Status update failed:', error);
      alert('Update failed - Backend error');
    }
  };

  const filteredOrders = orders.filter(order => 
    statusFilters === 'all' || order.status === statusFilters
  );

  // 🔥 SIMPLIFIED PRINT - No react-to-print needed!
  const printReceipt = (order) => {
    const printWindow = window.open('', '_blank');
    const receiptHTML = `
      <html>
      <head>
        <title>Airawat Receipt #${order.id}</title>
        <style>
          @media print { body { margin: 0; font-family: Arial, serif; } }
          body { font-family: Arial, serif; max-width: 80mm; margin: 20px auto; padding: 20px; }
          .header { text-align: center; border-bottom: 4px solid #4f46e5; padding-bottom: 20px; margin-bottom: 20px; }
          .header h1 { color: #4f46e5; font-size: 28px; margin: 0; font-weight: bold; }
          .items { margin: 20px 0; }
          .item { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
          .total { font-size: 24px; font-weight: bold; border-top: 3px solid #333; padding-top: 15px; margin-top: 20px; }
          .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>✨ AIRAWAT</h1>
          <p style="font-size: 18px; color: #4f46e5; margin: 5px 0;">Premium Imitation Jewellery</p>
          <p>Mumbai, Maharashtra</p>
          <p>Order #${order.id} | ${new Date(order.date).toLocaleDateString()}</p>
        </div>

        <div>
          <h3 style="margin-bottom: 15px; font-size: 16px;">Customer Details:</h3>
          <p><strong>${order.shippingAddress?.name || 'N/A'}</strong></p>
          <p>${order.shippingAddress?.phone || 'N/A'}</p>
          <p>${order.shippingAddress?.address || 'N/A'}</p>
          <p>${order.shippingAddress?.city || ''} - ${order.shippingAddress?.pincode || ''}</p>
        </div>

        <div class="items">
          <h3 style="margin-bottom: 15px; font-size: 16px;">Order Items:</h3>
          ${order.items?.map(item => `
            <div class="item">
              <span>${item.name} (x${item.quantity})</span>
              <span>₹${(item.price * item.quantity).toLocaleString()}</span>
            </div>
          `).join('') || '<p>No items</p>'}
        </div>

        <div class="total">
          <div style="display: flex; justify-content: space-between;">
            <span>TOTAL:</span>
            <span>₹${order.total.toLocaleString()}</span>
          </div>
        </div>

        <div class="footer">
          <p>Thank you for shopping with Airawat! 💎</p>
          <p>www.airawat.com</p>
        </div>
      </body>
    </html>
    `;
    printWindow.document.write(receiptHTML);
    printWindow.document.close();
    printWindow.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg font-semibold text-gray-600">Loading orders from database...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2 sm:mb-4">
            Manage Orders
          </h1>
          <p className="text-sm sm:text-lg lg:text-xl text-gray-600 max-w-md sm:max-w-2xl mx-auto px-4">
            LIVE order updates ↔ Customer checkout
          </p>
        </div>

        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-6 sm:p-8">
          {/* Status Filters */}
          <div className="flex flex-wrap gap-2 mb-6 justify-center sm:justify-start">
            {['all', 'pending', 'shipped', 'delivered', 'cancelled'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilters(status)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  statusFilters === status
                    ? 'bg-indigo-600 text-white shadow-lg'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
              >
                {status === 'all' ? 'All' : status.toUpperCase()}
                {status !== 'all' && (
                  <span className="ml-1 text-xs">({orders.filter(o => o.status === status).length})</span>
                )}
              </button>
            ))}
          </div>

          {/* Orders List */}
          <div className="space-y-4 max-h-[70vh] overflow-y-auto">
            {filteredOrders.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <p className="text-lg font-semibold mb-2">{statusFilters === 'all' ? 'No orders yet' : 'No orders in this status'}</p>
                <p className="text-sm">Customer checkouts will appear here automatically</p>
              </div>
            ) : (
              filteredOrders.map((order) => (
                <div key={order.id} className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100 hover:shadow-xl transition-all hover:-translate-y-1">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-6">
                    {/* Order Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-bold text-xl text-indigo-600">#{order.id}</span>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                          order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {order.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-gray-900 mb-1">₹{order.total}</p>
                      <p className="text-sm text-gray-600 mb-3">{new Date(order.date).toLocaleDateString()}</p>
                      
                      {order.shippingAddress && (
                        <div className="bg-white p-4 rounded-xl border">
                          <p className="font-semibold text-gray-900">{order.shippingAddress.name}</p>
                          <p className="text-sm text-gray-600">{order.shippingAddress.phone}</p>
                          <p className="text-sm text-gray-600 mt-1">{order.shippingAddress.address}, {order.shippingAddress.city} - {order.shippingAddress.pincode}</p>
                        </div>
                      )}
                    </div>

                    {/* Items Preview */}
                    <div className="flex flex-col items-end">
                      {order.items?.[0] && (
                        <img
                          src={order.items[0].images?.[0] || 'https://via.placeholder.com/80?text=Item'}
                          alt={order.items[0].name}
                          className="w-20 h-20 object-cover rounded-xl shadow-lg mb-2"
                        />
                      )}
                      <div className="text-right">
                        <p className="font-semibold text-sm">{order.items?.length || 0} items</p>
                      </div>
                    </div>

                    {/* Status + Print Buttons */}
                    <div className="flex flex-wrap gap-2 pt-2 lg:pt-0">
                      {order.status === 'pending' && (
                        <>
                          <button
                            onClick={() => updateOrderStatus(order.id, 'shipped')}
                            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 shadow-lg transition-all"
                          >
                            Mark Shipped
                          </button>
                          <button
                            onClick={() => updateOrderStatus(order.id, 'cancelled')}
                            className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 shadow-lg transition-all"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                      {order.status === 'shipped' && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'delivered')}
                          className="px-6 py-2 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700 shadow-lg transition-all"
                        >
                          Mark Delivered
                        </button>
                      )}
                      <button
                        onClick={() => printReceipt(order)}
                        className="px-6 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 shadow-lg transition-all"
                      >
                        🖨️ Print Receipt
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
  );
}
