const Order = require('../models/Order');
const axios = require('axios');

const NOTIF_SERVICE = process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:5004';

exports.placeOrder = async (req, res) => {
  try {
    const { userId, recipeId, quantity, total, address } = req.body;
    if (!userId || !recipeId || quantity == null || total == null) {
      return res.status(400).json({ success: false, message: 'Missing fields' });
    }

    const order = await Order.create({ userId, recipeId, quantity, totalPrice: total, status: 'placed' });

    // Trigger notification service (best-effort)
    try {
      await axios.post(`${NOTIF_SERVICE}/notify`, { type: 'order_created', order });
    } catch (err) {
      console.warn('Notification send failed:', err.message || err);
    }

    res.status(201).json({ success: true, order });
  } catch (err) {
    console.error('Place order error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.getOrdersByUser = async (req, res) => {
  try {
    const userId = req.params.userId;
    const orders = await Order.find({ userId }).sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    console.error('Get orders error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
