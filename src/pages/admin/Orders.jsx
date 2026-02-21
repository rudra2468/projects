import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    const savedOrders = JSON.parse(localStorage.getItem('airawat-orders') || '[]');
    setOrders(savedOrders);
  }, []);

  const updateOrderStatus = (orderId, newStatus) => {
    const updatedOrders = orders.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    );
    setOrders(updatedOrders);
    localStorage.setItem('airawat-orders', JSON.stringify(updatedOrders));
  };

  const filteredOrders = orders.filter(order => 
    filterStatus === 'all' || order.status === filterStatus
  );

  const getStatusColor = (status) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'shipped': 'bg-blue-100 text-blue-800',
      'delivered': 'bg-green-100 text-green-800',
      'cancelled': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">
            Orders ({filteredOrders.length})
          </h2>
          <p className="text-gray-600 mt-1">Manage customer orders</p>
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="w-full sm:w-48 p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Orders Table - DESKTOP */}
      <div className="hidden lg:block bg-white rounded-2xl shadow-lg border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-6 text-left font-semibold text-gray-900">Order ID</th>
                <th className="p-6 text-left font-semibold text-gray-900">Customer</th>
                <th className="p-6 text-left font-semibold text-gray-900">Total</th>
                <th className="p-6 text-left font-semibold text-gray-900">Status</th>
                <th className="p-6 text-left font-semibold text-gray-900">Date</th>
                <th className="p-6 text-left font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map(order => (
                <tr key={order.id} className="border-t hover:bg-gray-50">
                  <td className="p-6 font-mono text-sm">#{order.id}</td>
                  <td className="p-6">
                    <div>{order.userId ? `User ${order.userId}` : 'Guest'}</div>
                    <div className="text-sm text-gray-500">{order.items[0]?.name || 'N/A'}</div>
                  </td>
                  <td className="p-6 font-bold text-xl text-indigo-600">₹{order.total}</td>
                  <td className="p-6">
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`}>
                      {order.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-6 text-sm text-gray-600">
                    {new Date(order.date).toLocaleDateString()}
                  </td>
                  <td className="p-6">
                    <div className="flex items-center gap-2">
                      <select 
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className="text-sm border rounded-lg px-3 py-1 focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="pending">Pending</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Orders Cards - MOBILE */}
      <div className="lg:hidden space-y-4">
        {filteredOrders.map(order => (
          <div key={order.id} className="bg-white p-6 rounded-2xl shadow-lg border hover:shadow-xl">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="font-bold text-xl mb-1">Order #{order.id}</h4>
                <p className="text-indigo-600 font-bold text-2xl mb-2">₹{order.total}</p>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                  {order.status.toUpperCase()}
                </span>
              </div>
              <p className="text-sm text-gray-500">
                {new Date(order.date).toLocaleDateString()}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm mb-4">
              <div>
                <span className="text-gray-500">Customer:</span><br/>
                User {order.userId}
              </div>
              <div>
                <span className="text-gray-500">Items:</span><br/>
                {order.items.length}
              </div>
            </div>
            <select 
              value={order.status}
              onChange={(e) => updateOrderStatus(order.id, e.target.value)}
              className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500"
            >
              <option value="pending">Pending</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        ))}
      </div>

      {filteredOrders.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-300">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">No orders yet</h3>
          <p className="text-gray-500 mb-8">Orders will appear here when customers place them</p>
          <p className="text-sm text-gray-400">Test by placing an order from the frontend</p>
        </div>
      )}
    </div>
  );
}
