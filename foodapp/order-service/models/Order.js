const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  recipeId: { type: String, required: true },
  quantity: { type: Number, required: true, default: 1 },
  totalPrice: { type: Number, required: true },
  status: { type: String, default: 'placed' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
