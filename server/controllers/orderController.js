const Order = require('../models/Order');
const User = require('../models/User');
const { sendOrderStatusEmail } = require('../utils/email');

// GET /api/orders/search?query=<value>
exports.searchOrder = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) return res.status(400).json({ message: 'Search query is required' });

    const cleanQuery = query.trim().replace(/^#/, '');

    const orders = await Order.find({
      $or: [
        { orderId: { $regex: cleanQuery, $options: 'i' } },
        { awbNumber: { $regex: cleanQuery, $options: 'i' } },
        { referenceNumber: { $regex: cleanQuery, $options: 'i' } },
        { customerMobile: { $regex: cleanQuery, $options: 'i' } },
      ],
    }).populate('userId', 'name email mobile address');

    if (!orders.length) return res.status(404).json({ message: 'No orders found' });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/orders/:id
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('userId', 'name email mobile address');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/orders/cancel
exports.cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findOne({ orderId });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const cancellableStatuses = ['Confirmed', 'Packed'];
    if (!cancellableStatuses.includes(order.orderStatus)) {
      return res.status(400).json({ message: `Cannot cancel order in "${order.orderStatus}" status` });
    }

    order.orderStatus = 'Cancelled';
    await order.save();

    // Emit socket event for real-time update
    const io = req.app.get('io');
    if (io) {
      io.emit('orderUpdated', { orderId: order.orderId, status: 'Cancelled' });
      io.emit('dashboardUpdate');
    }

    res.json({ message: 'Order cancelled successfully', order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/orders/update-status  (Admin only)
exports.updateStatus = async (req, res) => {
  try {
    const { orderId, orderStatus, deliveryPersonName, deliveryPersonPhone, paymentStatus } = req.body;
    const validStatuses = ['Confirmed', 'Packed', 'Shipped', 'Out For Delivery', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(orderStatus)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const order = await Order.findOne({ orderId }).populate('userId', 'email name');
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const previousStatus = order.orderStatus; // Store old status before updating

    order.orderStatus = orderStatus;
    if (deliveryPersonName) order.deliveryPersonName = deliveryPersonName;
    if (deliveryPersonPhone) order.deliveryPersonPhone = deliveryPersonPhone;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    await order.save();

    // Trigger email ONLY if status changed
    if (previousStatus !== orderStatus) {
      await sendOrderStatusEmail(order, order.userId?.email);
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('orderUpdated', { orderId: order.orderId, status: orderStatus });
      io.emit('dashboardUpdate');
    }

    res.json({ message: 'Status updated successfully', order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/orders/create (Admin creates orders)
exports.createOrder = async (req, res) => {
  try {
    const {
      userId, awbNumber, referenceNumber, productName, quantity, price,
      totalAmount, paymentMethod, deliveryPersonName, deliveryPersonPhone,
      customerName, customerAddress, customerMobile,
    } = req.body;

    // Find user to get customer details if not provided
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const orderId = 'ORD' + Date.now();
    
    // Auto-generate dummy delivery person details
    const dummyNames = ['Ramesh Kumar', 'Suresh Singh', 'Amit Patel', 'Vikram Sharma', 'Rahul Gupta'];
    const randomName = dummyNames[Math.floor(Math.random() * dummyNames.length)];
    const randomPhone = '987' + Math.floor(1000000 + Math.random() * 9000000).toString();

    const order = await Order.create({
      orderId, userId,
      awbNumber: awbNumber || 'AWB' + Date.now(),
      referenceNumber: referenceNumber || 'REF' + Date.now(),
      productName, quantity, price,
      totalAmount: totalAmount || price * quantity,
      paymentMethod: paymentMethod || 'Unpaid',
      deliveryPersonName: deliveryPersonName || randomName,
      deliveryPersonPhone: deliveryPersonPhone || randomPhone,
      customerName: customerName || user.name,
      customerAddress: customerAddress || user.address,
      customerMobile: customerMobile || user.mobile,
    });

    // Send email for newly created ("Confirmed") order
    await sendOrderStatusEmail(order, user.email);

    const io = req.app.get('io');
    if (io) io.emit('dashboardUpdate');

    res.status(201).json({ message: 'Order created successfully', order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/orders/user  (orders for logged-in user)
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
