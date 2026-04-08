const router = require('express').Router();
const auth = require('../middleware/auth');
const adminMw = require('../middleware/admin');
const {
  searchOrder, getOrderById, cancelOrder, updateStatus, createOrder, getUserOrders
} = require('../controllers/orderController');

router.get('/search', searchOrder);       // public — no login required
router.get('/user', auth, getUserOrders);
router.get('/:id', getOrderById);          // public — no login required
router.put('/cancel', auth, cancelOrder);
router.put('/update-status', auth, adminMw, updateStatus);
router.post('/create', auth, adminMw, createOrder);

module.exports = router;
