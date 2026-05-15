import React, { useEffect, useState } from 'react';
import { getCart, saveCart, removeFromCart, addToCart, clearCart } from '../utils/cart';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = '/api';

const Cart = () => {
  const [items, setItems] = useState([]);
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setItems(getCart());
    const onCart = () => setItems(getCart());
    window.addEventListener('cartUpdated', onCart);
    window.addEventListener('storage', onCart);
    return () => { window.removeEventListener('cartUpdated', onCart); window.removeEventListener('storage', onCart); };
  }, []);

  const updateQty = (id, qty) => {
    const list = items.map(i => i.id === id ? { ...i, quantity: Math.max(1, qty) } : i);
    saveCart(list);
    setItems(list);
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const remove = (id) => {
    const list = items.filter(i => i.id !== id);
    saveCart(list);
    setItems(list);
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const total = items.reduce((acc, it) => acc + (it.price || 0) * (it.quantity || 1), 0);

  const payNow = async () => {
    if (items.length === 0) return alert('Cart is empty');
    if (!address.trim()) return alert('Please enter delivery address');

    setLoading(true);
    try {
      // fake payment simulation
      await new Promise(r => setTimeout(r, 800));

      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId') || 'guest';

      // place orders for each item
      for (const it of items) {
        await axios.post(`${API}/orders`, {
          userId,
          recipeId: it.id,
          quantity: it.quantity || 1,
          total: (it.price || 0) * (it.quantity || 1),
          address
        }, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
      }

      clearCart();
      alert('Payment successful and orders placed!');
      navigate('/orders');
    } catch (err) {
      console.error('Checkout error', err);
      alert(err.response?.data?.message || 'Payment or order failed');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) return (
    <div className="min-h-screen py-20">
      <div className="app-container">
        <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-gray-100">
          <h3 className="text-xl font-bold mb-2">Your cart is empty</h3>
          <p className="text-gray-500">Add dishes to your cart from the menu.</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen py-10">
      <div className="app-container max-w-4xl">
        <h2 className="text-3xl font-extrabold mb-6">Your Cart</h2>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 space-y-4">
            {items.map(it => (
              <div key={it.id} className="flex items-center gap-4">
                <div className="w-24 h-20 rounded-xl bg-gray-100 bg-cover bg-center" style={{ backgroundImage: `url(${it.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'})` }} />
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-semibold text-gray-900">{it.title}</div>
                      <div className="text-sm text-gray-500">₹{it.price}</div>
                    </div>
                    <div className="text-sm font-bold">₹{(it.price || 0) * (it.quantity || 1)}</div>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <button className="px-3 py-1 bg-gray-100 rounded-lg" onClick={() => updateQty(it.id, (it.quantity || 1) - 1)}>-</button>
                    <div className="px-3 py-1 border rounded-lg">{it.quantity || 1}</div>
                    <button className="px-3 py-1 bg-gray-100 rounded-lg" onClick={() => updateQty(it.id, (it.quantity || 1) + 1)}>+</button>
                    <button className="ml-4 text-sm text-red-500" onClick={() => remove(it.id)}>Remove</button>
                  </div>
                </div>
              </div>
            ))}

            <div className="pt-4 border-t flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="text-sm text-gray-500">Delivery address</div>
                <input value={address} onChange={e => setAddress(e.target.value)} placeholder="Street, city, zip kod" className="mt-2 w-full sm:w-96 bg-gray-50 border border-gray-200 rounded-lg p-3" />
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500">Total</div>
                <div className="text-2xl font-extrabold text-emerald-600">₹{total}</div>
                <button onClick={payNow} disabled={loading} className="mt-3 w-full sm:w-auto bg-gradient-to-r from-emerald-600 to-teal-500 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl">{loading ? 'Processing...' : 'Pay Now'}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
