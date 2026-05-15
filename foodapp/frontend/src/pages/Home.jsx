import React, { useEffect, useState } from "react";
import axios from "axios";
import { Search, ChefHat, Sparkles, TrendingUp, Filter } from 'lucide-react';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';

const API = '/api';

const Home = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [orderModalRecipe, setOrderModalRecipe] = useState(null);
  const [address, setAddress] = useState('');

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const res = await axios.get(`${API}/recipes`);
        setRecipes(res.data.recipes || res.data || []);
      } catch (err) {
        console.error(err);
        setError('Failed to load recipes. Please ensure the backend is running.');
      } finally {
        setLoading(false);
      }
    };
    fetchRecipes();
  }, []);

  const handleOrderClick = (recipe) => {
    setOrderModalRecipe(recipe);
    setAddress('');
  };

  const confirmOrder = async () => {
    if (!address.trim()) {
      alert("Please enter a valid delivery address.");
      return;
    }
    
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId') || 'guest';
    try {
      await axios.post(`${API}/orders`, {
        userId,
        recipeId: orderModalRecipe._id || orderModalRecipe.id,
        quantity: 1,
        total: orderModalRecipe.price,
        address: address
      }, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      alert('Successfully placed order for ' + orderModalRecipe.title + '!');
      setOrderModalRecipe(null);
      setAddress('');
    } catch (err) {
      console.error(err);
      alert('Order failed. Please try again.');
    }
  };

  const matchesCategory = (r) => {
    if (category === 'All') return true;
    const desc = (r.description || '').toLowerCase();
    const title = (r.title || '').toLowerCase();
    
    const isNonVeg = /chicken|mutton|fish|egg|shrimp|prawn|meat/.test(desc + ' ' + title);
    
    if (category === 'Veg') return !isNonVeg;
    if (category === 'Non-Veg') return isNonVeg;
    if (category === 'Fast Food') return /burger|pizza|fries|sandwich|roll|noodle|gobi/.test(desc + ' ' + title);
    return true;
  };

  const filtered = recipes.filter(r => {
    const q = query.trim().toLowerCase();
    const matchesQuery = !q || (r.title || '').toLowerCase().includes(q) || (r.description || '').toLowerCase().includes(q);
    return matchesQuery && matchesCategory(r);
  });

  const categories = [
    { name: 'All', icon: Sparkles },
    { name: 'Veg', icon: ChefHat },
    { name: 'Non-Veg', icon: TrendingUp },
    { name: 'Fast Food', icon: Filter }
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 pt-16 pb-32">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center opacity-20 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-transparent to-transparent"></div>
        
        <div className="app-container relative z-10 pt-12 lg:pt-20">
          <div className="max-w-2xl animate-slide-up">
            <span className="inline-block py-1 px-3 rounded-full bg-emerald-500/20 text-emerald-100 backdrop-blur-md border border-emerald-400/30 text-sm font-semibold mb-6">
              100% Homemade Authenticity
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight mb-6 leading-tight">
              Discover authentic <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-teal-300">homemade flavors</span> near you
            </h1>
            <p className="text-lg text-emerald-50 mb-8 max-w-xl font-medium opacity-90 leading-relaxed">
              Skip the commercial restaurants. Experience meals cooked with love by local home chefs in your neighborhood.
            </p>
            
            <div className="relative group max-w-xl">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-hover:text-emerald-500 transition-colors z-10">
                <Search size={20} />
              </div>
              <input 
                className="w-full bg-white text-gray-900 rounded-2xl pl-12 pr-6 py-4 shadow-2xl outline-none focus:ring-4 focus:ring-emerald-500/30 transition-shadow text-lg font-medium placeholder-gray-400" 
                placeholder="What are you craving today?" 
                value={query} 
                onChange={e => setQuery(e.target.value)} 
              />
            </div>
          </div>
        </div>
      </div>

      <div className="app-container -mt-16 relative z-20">
        {/* Category Filters */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-4 mb-10 flex flex-wrap gap-2 md:gap-4 items-center justify-center md:justify-start backdrop-blur-xl">
          <span className="text-gray-400 font-medium px-2 hidden lg:block">Categories:</span>
          {categories.map(({name, icon: Icon}) => (
            <button 
              key={name} 
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition-all duration-300 ${
                category === name 
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-lg shadow-emerald-500/30 transform scale-105'
                  : 'bg-slate-50 text-gray-600 hover:bg-emerald-50 hover:text-emerald-600 border border-gray-100 hover:border-emerald-200'
              }`} 
              onClick={() => setCategory(name)}
            >
              <Icon size={16} />
              <span>{name}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900">
            {query ? 'Search Results' : 'Popular Dishes'}
          </h2>
          <div className="text-sm font-medium text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
            {filtered.length} Dishes
          </div>
        </div>

        {error && <ErrorBox message={error} />}
        {loading && <Spinner />}

        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm animate-fade-in">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search size={32} className="text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No delicious dishes found</h3>
            <p className="text-gray-500 max-w-sm mx-auto">We couldn't find any recipes matching your search. Try adjusting your filters or search term!</p>
            <button 
              onClick={() => { setQuery(''); setCategory('All'); }}
              className="mt-6 font-medium text-emerald-600 hover:text-emerald-700 underline underline-offset-4"
            >
              Clear all filters
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
          {filtered.map((r, i) => (
            <div key={r._id || r.id} className="animate-slide-up" style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'both' }}>
              <Card recipe={r} onOrder={handleOrderClick} />
            </div>
          ))}
        </div>
      </div>

      {/* Order Modal */}
      {orderModalRecipe && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" onClick={() => setOrderModalRecipe(null)}></div>
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative z-10 animate-slide-up border border-white/50">
            <div className="h-36 bg-gray-100 relative" style={{ backgroundImage: `url(${orderModalRecipe.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600'})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
              <div className="absolute bottom-4 left-6 right-6 flex justify-between items-end">
                <div className="text-white text-xl font-bold line-clamp-1">{orderModalRecipe.title}</div>
                <div className="text-emerald-300 font-extrabold text-lg">₹{orderModalRecipe.price}</div>
              </div>
            </div>
            
            <div className="p-6">
               <h3 className="text-gray-800 font-bold mb-1 text-lg flex items-center gap-2">
                 Delivery Location
               </h3>
               <p className="text-gray-500 text-sm mb-5 leading-relaxed">Where should we deliver this delicious home-cooked meal?</p>
               
               <div className="mb-6">
                 <textarea 
                   rows="3" 
                   className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 text-sm outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-all resize-none shadow-inner text-gray-800"
                   placeholder="Enter your detailed street address, apartment number, and zip code..."
                   value={address}
                   onChange={e => setAddress(e.target.value)}
                 ></textarea>
               </div>
               
               <div className="flex gap-3">
                 <button 
                   onClick={() => setOrderModalRecipe(null)}
                   className="flex-1 py-3.5 px-4 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors"
                 >
                   Cancel
                 </button>
                 <button 
                   onClick={confirmOrder}
                   className="flex-1 py-3.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 active:scale-[0.98] transition-all"
                 >
                   Confirm Order
                 </button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;