const Order = require('../models/Order');
const Feedback = require('../models/Feedback');
const User = require('../models/User');

// GET /api/admin/dashboard
exports.getDashboard = async (req, res) => {
  try {
    const [total, delivered, cancelled, pending, shipped, outForDelivery] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: 'Delivered' }),
      Order.countDocuments({ orderStatus: 'Cancelled' }),
      Order.countDocuments({ orderStatus: { $in: ['Confirmed', 'Packed'] } }),
      Order.countDocuments({ orderStatus: 'Shipped' }),
      Order.countDocuments({ orderStatus: 'Out For Delivery' }),
    ]);

    const revenueResult = await Order.aggregate([
      { $match: { orderStatus: 'Delivered' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);
    const revenue = revenueResult[0]?.total || 0;

    res.json({ total, delivered, cancelled, pending, shipped, outForDelivery, revenue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/orders
exports.getAllOrders = async (req, res) => {
  try {
    const { status, payment, search, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (status && status !== 'All') filter.orderStatus = status;
    if (payment && payment !== 'All') filter.paymentMethod = payment;
    if (search) {
      const cleanSearch = search.trim().replace(/^#/, '');
      filter.$or = [
        { orderId: { $regex: cleanSearch, $options: 'i' } },
        { awbNumber: { $regex: cleanSearch, $options: 'i' } },
        { customerMobile: { $regex: cleanSearch, $options: 'i' } },
        { referenceNumber: { $regex: cleanSearch, $options: 'i' } },
        { customerName: { $regex: cleanSearch, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [orders, totalCount] = await Promise.all([
      Order.find(filter)
        .populate('userId', 'name email mobile')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Order.countDocuments(filter),
    ]);

    // Attach feedback to each order
    const ordersWithFeedback = await Promise.all(
      orders.map(async (order) => {
        const feedback = await Feedback.findOne({ orderId: order.orderId });
        return { ...order.toObject(), feedback };
      })
    );

    res.json({ orders: ordersWithFeedback, totalCount, page: parseInt(page), totalPages: Math.ceil(totalCount / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
