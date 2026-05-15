import React, { useEffect, useState } from "react";
import axios from "axios";
import { ShoppingBag, Clock, CheckCircle2, Package, Search } from "lucide-react";
import Spinner from "../components/Spinner";

const API = '/api';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const userId = localStorage.getItem('userId') || 'guest';

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API}/orders/${userId}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
        const ordersData = res.data.orders || [];

        // fetch recipe details for each order if available
        const withRecipe = await Promise.all(ordersData.map(async (o) => {
          try {
            const r = await axios.get(`${API}/recipes/${o.recipeId}`);
            return { ...o, recipe: r.data.recipe || null };
          } catch (err) {
            return { ...o, recipe: null };
          }
        }));
        
        // Sort by newest first
        withRecipe.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setOrders(withRecipe);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [userId]);

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="app-container max-w-4xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-emerald-100 p-3 rounded-2xl text-emerald-600">
            <ShoppingBag size={28} />
          </div>
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Order History</h2>
            <p className="text-gray-500 font-medium mt-1">Track and manage your delicious deliveries</p>
          </div>
        </div>

        {loading && <div className="mt-20"><Spinner /></div>}
        
        {!loading && orders.length === 0 && (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm animate-fade-in mt-8">
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package size={32} className="text-emerald-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No orders yet</h3>
            <p className="text-gray-500 max-w-sm mx-auto">Looks like you haven't placed any orders. Explore our menu and find something delicious!</p>
            <button 
              onClick={() => window.location.href = '/'}
              className="mt-6 font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-500 px-6 py-3 rounded-xl shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 transition-all active:scale-95 text-sm"
            >
              Browse Menu
            </button>
          </div>
        )}

        <div className="flex flex-col gap-5 relative">
          {/* Subtle timeline line */}
          {orders.length > 0 && (
            <div className="absolute left-[27px] top-6 bottom-6 w-0.5 bg-gray-100 hidden md:block"></div>
          )}

          {orders.map((o, i) => {
            const date = new Date(o.createdAt);
            const statusColor = o.status === 'Completed' || o.status === 'Delivered' ? 'text-emerald-600 bg-emerald-50 border border-emerald-100' : 'text-amber-600 bg-amber-50 border border-amber-100';
            
            return (
              <div key={o._id || o.id || i} className="relative flex gap-6 md:gap-8 items-start animate-slide-up" style={{animationDelay: `${i * 100}ms`, animationFillMode: 'both'}}>
                
                {/* Timeline node */}
                <div className="hidden md:flex flex-col items-center mt-6 z-10">
                  <div className="w-14 h-14 rounded-full bg-white border-4 border-gray-50 shadow-sm flex items-center justify-center text-emerald-500">
                    <CheckCircle2 size={24} />
                  </div>
                </div>

                <div className="bg-white p-5 md:p-6 rounded-3xl shadow-sm border border-gray-100 flex-1 hover:shadow-lg transition-shadow duration-300">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4 pb-4 border-b border-gray-50">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
                      <Clock size={16} />
                      <span>Ordered time: {date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} • Expected in 20-30 mins</span>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${statusColor}`}>
                      {o.status || 'Processing'}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div className="flex items-center gap-4 flex-1">
                      <div 
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gray-100 flex-shrink-0 bg-cover bg-center border border-gray-100 shadow-inner"
                        style={{ backgroundImage: `url(${o.recipe?.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80'})` }}
                      ></div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-1 leading-tight">{o.recipe?.title || o.recipeId}</h3>
                        <p className="text-sm text-gray-500 line-clamp-2 md:max-w-md leading-relaxed">
                          {o.recipe?.description || 'Authentic homemade delicacy'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:items-end justify-center pt-4 sm:pt-0 border-t sm:border-t-0 border-gray-50 mt-4 sm:mt-0">
                      <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1">Total Amount</span>
                      <span className="text-2xl font-black text-emerald-600 tracking-tight">₹{o.totalPrice || o.total}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Orders;