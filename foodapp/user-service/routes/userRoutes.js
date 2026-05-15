const express = require('express');
const router = express.Router();

const { register, login } = require('../controllers/authController');
const { addFavorite, getFavorites } = require('../controllers/userController');
const User = require('../models/User'); 

router.post('/register', register);
router.post('/login', login);

// Simple list users (admin convenience)
router.get('/', async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching users' });
  }
});

// Favorites API
router.post('/favorites', addFavorite);
router.get('/favorites/:userId', getFavorites);

module.exports = router;