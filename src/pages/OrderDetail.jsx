import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    const orders = JSON.parse(localStorage.getItem('airawat-orders') || '[]');
    const foundOrder = orders.find(o => o.id === parseInt(id));
    setOrder(foundOrder);
  }, [id]);

  if (!order) return <div>Order not found</div>;

  return (
    <div className="p-4 pt-20">
      <button onClick={() => navigate('/orders')} className="mb-4">← Back to Orders</button>
      <div className="bg-white p-6 rounded-lg shadow">
        <h1 className="text-2xl font-bold mb-4">Order #{order.id}</h1>
        <p>Status: {order.status}</p>
        <p>Date: {new Date(order.date).toLocaleDateString()}</p>
        <p>Address: {order.address}</p>
        <div>Total: ₹{order.total}</div>
        <div className="mt-4">
          {order.items.map(item => (
            <div key={item.id} className="flex justify-between py-2">
              <span>{item.name} x{item.quantity}</span>
              <span>₹{item.price * item.quantity}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
