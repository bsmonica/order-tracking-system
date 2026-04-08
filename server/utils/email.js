const dotenv = require('dotenv');
dotenv.config();

const sendOrderStatusEmail = async (order, customerEmail) => {
  const allowedStatuses = ['Confirmed', 'Out For Delivery', 'Delivered'];
  
  if (!allowedStatuses.includes(order.orderStatus)) return;

  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.warn('BREVO_API_KEY is not configured in .env. Skipping email sending.');
    return;
  }

  const payload = {
    sender: { name: 'OrderTrack System', email: 'bsmonica06@gmail.com' },
    to: [{ email: customerEmail, name: order.customerName || 'Customer' }],
    subject: `Order Update: ${order.orderStatus} (Order #${order.orderId})`,
    htmlContent: `
      <div style="font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; color: #333;">
        <h2 style="color: #2d6a4f;">Hi ${order.customerName || 'Customer'},</h2>
        <p>Your order status has been updated to: <strong style="color: #52b788; font-size: 1.1em;">${order.orderStatus}</strong></p>
        
        <div style="background-color: #f1f8f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0;"><strong>Order ID:</strong> #${order.orderId}</p>
          <p style="margin: 5px 0 0 0;"><strong>Product:</strong> ${order.productName}</p>
          <p style="margin: 5px 0 0 0;"><strong>Tracking / AWB:</strong> ${order.awbNumber}</p>
        </div>
        
        <p>You can track your order at any time using your Order ID on our website.</p>
        <p>Thank you for shopping with us!<br><strong>The OrderTrack Team</strong></p>
      </div>
    `
  };

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const err = await response.json();
      console.error('Brevo API Error:', err);
    } else {
      console.log(`✅ Email successfully sent to ${customerEmail} for status ${order.orderStatus}`);
    }
  } catch (error) {
    console.error('Failed to send email via Brevo:', error.message);
  }
};

module.exports = { sendOrderStatusEmail };
