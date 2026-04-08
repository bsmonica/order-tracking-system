const router = require('express').Router();
const auth = require('../middleware/auth');
const adminMw = require('../middleware/admin');
const { getDashboard, getAllOrders, getAllUsers } = require('../controllers/adminController');

router.get('/dashboard', auth, adminMw, getDashboard);
router.get('/orders', auth, adminMw, getAllOrders);
router.get('/users', auth, adminMw, getAllUsers);

module.exports = router;
