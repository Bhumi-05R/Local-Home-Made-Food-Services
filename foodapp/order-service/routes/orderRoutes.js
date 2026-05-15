const express = require('express');
const router = express.Router();
const { placeOrder, getOrdersByUser } = require('../controllers/orderController');

router.post('/', placeOrder);
router.get('/:userId', getOrdersByUser);

module.exports = router;
