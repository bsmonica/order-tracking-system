const Feedback = require('../models/Feedback');
const Order = require('../models/Order');

// POST /api/feedback
exports.submitFeedback = async (req, res) => {
  try {
    const { orderId, rating, feedbackMessage } = req.body;
    const order = await Order.findOne({ orderId });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.orderStatus !== 'Delivered') {
      return res.status(400).json({ message: 'Feedback only allowed for delivered orders' });
    }

    const existing = await Feedback.findOne({ orderId });
    if (existing) return res.status(400).json({ message: 'Feedback already submitted for this order' });

    const feedback = await Feedback.create({
      orderId,
      userId: req.user.id,
      rating,
      feedbackMessage,
    });
    const io = req.app.get('io');
    if (io) io.emit('dashboardUpdate');

    res.status(201).json({ message: 'Feedback submitted', feedback });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/feedback
exports.getAllFeedback = async (req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .populate('userId', 'name email')
      .sort({ date: -1 });
    res.json({ feedbacks });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/feedback/:orderId
exports.getOrderFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findOne({ orderId: req.params.orderId });
    res.json({ feedback });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
