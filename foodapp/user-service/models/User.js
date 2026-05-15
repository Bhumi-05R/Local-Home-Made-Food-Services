const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'user' }
  ,
  // Favorites: array of recipe IDs (stored as strings or ObjectId)
  favorites: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
