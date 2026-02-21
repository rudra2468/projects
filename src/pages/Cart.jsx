import { useCart } from '../contexts/CartContext';
import { useNavigate } from 'react-router-dom';

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, getCartTotal } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="p-4 pt-20 flex flex-col items-center justify-center h-96">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Your Cart is Empty</h1>
        <p className="text-gray-500 mb-8">Add some products to get started</p>
        <button 
          onClick={() => navigate('/')}
          className="bg-indigo-500 text-white px-8 py-3 rounded-full font-medium"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 pt-4 space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Shopping Cart</h1>
      
      <div className="space-y-4">
        {cart.map((item) => (
          <div key={item.id} className="flex items-center space-x-4 p-4 border rounded-lg">
            <img 
              src={item.images[0]} 
              alt={item.name}
              className="w-20 h-20 object-cover rounded-lg"
            />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 truncate">{item.name}</h3>
              <p className="text-indigo-600 font-bold">₹{item.price}</p>
            </div>
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                className="w-10 h-10 border rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100"
              >
                -
              </button>
              <span className="w-8 text-center font-medium">{item.quantity}</span>
              <button 
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                className="w-10 h-10 border rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100"
              >
                +
              </button>
            </div>
            <button 
              onClick={() => removeFromCart(item.id)}
              className="text-red-500 hover:text-red-700 font-medium ml-4"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="pt-4 border-t space-y-4">
        <div className="flex justify-between text-lg font-bold">
          <span>Total:</span>
          <span>₹{getCartTotal()}</span>
        </div>
        <button 
          onClick={() => navigate('/checkout')}
          className="w-full bg-indigo-500 text-white py-4 rounded-full font-bold text-lg"
          disabled={cart.length === 0}
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}
