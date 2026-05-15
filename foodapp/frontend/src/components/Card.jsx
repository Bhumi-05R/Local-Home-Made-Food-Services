import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Clock, Heart } from 'lucide-react';
import { addToCart } from '../utils/cart';

const Card = ({ recipe, onOrder }) => {
  const id = recipe._id || recipe.id;
  const API = '/api';
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    const checkFav = async () => {
      try {
        const userId = localStorage.getItem('userId');
        if (!userId) return;
        const res = await axios.get(`${API}/users/favorites/${userId}`);
        const favs = res.data.favorites || [];
        setIsFav(favs.includes(String(id)));
      } catch (err) {
        // ignore
      }
    };
    checkFav();
  }, [id]);
  
  // High quality placeholder if no image
  const defaultImage = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";
  const imageToUse = recipe.image || defaultImage;

  const isNonVeg = /chicken|mutton|fish|egg|shrimp|prawn|meat/i.test((recipe.description || '') + ' ' + (recipe.title || ''));
  const derivedCategory = recipe.category || (isNonVeg ? 'Non-Veg' : 'Veg');

  return (
    <div className="card-shadow group relative bg-white rounded-2xl overflow-hidden flex flex-col h-full animate-fade-in">
        <div className="absolute top-3 right-3 z-10 flex gap-2">
          <button
            onClick={async (e) => {
              e.preventDefault();
              const token = localStorage.getItem('token');
              const userId = localStorage.getItem('userId');
              if (!userId || !token) {
                alert('Please login to add favorites');
                return;
              }
              try {
                const res = await axios.post(`${API}/users/favorites`, { userId, recipeId: id }, { headers: { Authorization: `Bearer ${token}` } });
                setIsFav(res.data.action === 'added');
              } catch (err) {
                console.error('Favorite error', err);
                const serverMsg = err.response && err.response.data && (err.response.data.message || JSON.stringify(err.response.data));
                alert(serverMsg || err.message || 'Failed to update favorites');
              }
            }}
            className={`p-2 bg-white/80 backdrop-blur-md rounded-full shadow-sm transition-all ${isFav ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
            title={isFav ? 'Remove favorite' : 'Add to favorites'}
          >
            <Heart size={18} />
          </button>

          <button
            onClick={(e) => {
              e.preventDefault();
              try {
                addToCart(recipe);
                alert('Added to cart');
              } catch (err) {
                console.error('Add to cart', err);
                alert('Failed to add to cart');
              }
            }}
            className="p-2 bg-white/80 backdrop-blur-md rounded-full shadow-sm text-gray-400 hover:text-emerald-600 transition-all"
            title="Add to cart"
          >
            <ShoppingCart size={18} />
          </button>
        </div>

      <Link to={`/recipes/${id}`} className="block relative overflow-hidden h-48 sm:h-56">
        <div 
          className="w-full h-full bg-gray-200 transition-transform duration-500 ease-in-out group-hover:scale-110" 
          style={{ backgroundImage: `url(${imageToUse})`, backgroundSize: 'cover', backgroundPosition: 'center' }} 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </Link>

      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <Link to={`/recipes/${id}`}>
            <h3 className="text-xl font-bold text-gray-900 group-hover:text-emerald-600 transition-colors line-clamp-1">{recipe.title}</h3>
          </Link>
          <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100 shadow-sm">
            <Star size={12} className="text-amber-500 fill-amber-500" />
            <span className="text-xs font-bold text-amber-800">{recipe.averageRating ? recipe.averageRating.toFixed(1) : (recipe.rating || 4.5)}</span>
            <span className="text-[10px] font-medium text-amber-600/80 ml-0.5">({recipe.numReviews || 0})</span>
          </div>
        </div>

        <p className="text-sm text-gray-500 mb-4 line-clamp-2 leading-relaxed flex-grow">{recipe.description}</p>
        
        <div className="flex items-center gap-3 text-xs text-gray-500 mb-4">
          <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">
            <Clock size={12} /> <span>30 min</span>
          </div>
          <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-md">
            <span className={isNonVeg ? 'text-red-500' : 'text-green-600'}>●</span>
            <span className="font-medium text-gray-700">{derivedCategory}</span>
          </div>
        </div>

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
          <div className="flex flex-col">
            <span className="text-xs text-gray-400 font-medium">Price</span>
            <span className="text-lg font-extrabold text-emerald-600">₹{recipe.price}</span>
          </div>
          <button 
            onClick={(e) => { e.preventDefault(); onOrder(recipe); }} 
            className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-500 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-emerald-500/30 transition-all active:scale-95"
          >
            <ShoppingCart size={16} />
            <span>Order</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Card;
