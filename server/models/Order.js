const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  awbNumber: { type: String, required: true, unique: true },
  referenceNumber: { type: String, required: true, unique: true },
  productName: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  paymentMethod: {
    type: String,
    enum: ['Paid', 'Unpaid', 'COD'],
    default: 'Unpaid',
  },
  paymentStatus: {
    type: String,
    enum: ['Paid', 'Pending'],
    default: 'Pending',
  },
  orderStatus: {
    type: String,
    enum: ['Confirmed', 'Packed', 'Shipped', 'Out For Delivery', 'Delivered', 'Cancelled'],
    default: 'Confirmed',
  },
  deliveryPersonName: { type: String, default: '' },
  deliveryPersonPhone: { type: String, default: '' },
  customerName: { type: String },
  customerAddress: { type: String },
  customerMobile: { type: String },
}, { timestamps: true });

// Text index for search
orderSchema.index({ orderId: 'text', awbNumber: 'text', referenceNumber: 'text', customerMobile: 'text' });

module.exports = mongoose.model('Order', orderSchema);
