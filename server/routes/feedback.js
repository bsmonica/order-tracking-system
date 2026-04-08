const router = require('express').Router();
const auth = require('../middleware/auth');
const adminMw = require('../middleware/admin');
const { submitFeedback, getAllFeedback, getOrderFeedback } = require('../controllers/feedbackController');

router.post('/', auth, submitFeedback);
router.get('/admin', auth, adminMw, getAllFeedback);
router.get('/:orderId', auth, getOrderFeedback);

module.exports = router;
