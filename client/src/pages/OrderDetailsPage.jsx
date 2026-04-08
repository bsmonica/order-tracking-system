import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { getOrderById, cancelOrder, getOrderFeedback } from '../services/api';
import OrderStepper from '../components/OrderStepper';
import InvoiceDownload from '../components/InvoiceDownload';
import RatingForm from '../components/RatingForm';
import toast from 'react-hot-toast';

const getStatusBadge = (status) => {
  const map = { 'Confirmed': 'badge-confirmed', 'Packed': 'badge-packed', 'Shipped': 'badge-shipped', 'Out For Delivery': 'badge-out', 'Delivered': 'badge-delivered', 'Cancelled': 'badge-cancelled' };
  return map[status] || 'badge-confirmed';
};

export default function OrderDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const fetchOrder = async () => {
    try {
      const res = await getOrderById(id);
      setOrder(res.data.order);
      if (res.data.order.orderStatus === 'Delivered') {
        const fb = await getOrderFeedback(res.data.order.orderId);
        setFeedback(fb.data.feedback);
      }
    } catch {
      toast.error('Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    const backendUrl = import.meta.env.VITE_API_URL || 'https://order-tracking-system-r2fk.onrender.com';
    const socket = io(backendUrl);
    socket.on('orderUpdated', (data) => {
      if (order && data.orderId === order.orderId) {
        fetchOrder();
        toast.success(`Order status changed to ${data.status}!`, { icon: '🔔' });
      } else if (!order) {
        fetchOrder();
      }
    });
    return () => socket.disconnect();
  }, [id, order?.orderId]);

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(true);
    try {
      await cancelOrder(order.orderId);
      toast.success('Order cancelled successfully');
      fetchOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel order');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg, #0d1a17 0%, #1a3d2e 55%, #2d6a4f 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div className="cream-glow" style={{
          width: '72px', height: '72px', borderRadius: '20px',
          background: 'rgba(82,183,136,0.1)', border: '1px solid rgba(82,183,136,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '32px', margin: '0 auto 16px'
        }}>⏳</div>
        <p style={{ color: '#7aab90', fontWeight: 600 }}>Loading order details...</p>
      </div>
    </div>
  );

  if (!order) return null;

  const canCancel = ['Confirmed', 'Packed'].includes(order.orderStatus);

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg, #0d1a17 0%, #1a3d2e 60%, #2d6a4f 100%)' }}>
      {/* Navbar */}
      <nav style={{
        background: 'rgba(13, 26, 23, 0.7)',
        backdropFilter: 'blur(14px)',
        borderBottom: '1px solid rgba(82,183,136,0.18)',
        padding: '16px 28px',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        position: 'sticky', top: 0, zIndex: 50
      }}>
        <button onClick={() => navigate('/track')} style={{
          background: 'rgba(82,183,136,0.1)', border: '1px solid rgba(82,183,136,0.2)',
          color: '#52b788', cursor: 'pointer', fontSize: '16px', padding: '6px 12px',
          borderRadius: '10px', transition: 'all 0.2s', fontFamily: 'inherit'
        }}
          onMouseEnter={e => e.target.style.background = 'rgba(82,183,136,0.2)'}
          onMouseLeave={e => e.target.style.background = 'rgba(82,183,136,0.1)'}>← Back</button>
        <div style={{
          width: '32px', height: '32px', borderRadius: '9px',
          background: 'linear-gradient(135deg, #2d6a4f, #52b788)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px'
        }}>📦</div>
        <span className="gradient-text" style={{ fontWeight: 800, fontSize: '17px' }}>OrderTrack</span>
        <span style={{ color: 'rgba(82,183,136,0.4)', fontSize: '14px' }}>/ Order Details</span>
      </nav>

      <div style={{ maxWidth: '860px', margin: '0 auto', padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* Order Header Card */}
        <div className="card fade-in">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
            <div>
              <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#b7e4c7', marginBottom: '4px' }}>Order #{order.orderId}</h2>
              <div style={{ color: '#7aab90', fontSize: '13px' }}>
                Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className={`badge ${getStatusBadge(order.orderStatus)}`} style={{ fontSize: '13px', padding: '6px 16px' }}>{order.orderStatus}</span>
              <InvoiceDownload order={order} />
              {canCancel && (
                <button className="btn-danger" onClick={handleCancel} disabled={cancelling} style={{ padding: '8px 16px', fontSize: '13px', opacity: cancelling ? 0.7 : 1 }}>
                  {cancelling ? 'Cancelling...' : '✕ Cancel Order'}
                </button>
              )}
            </div>
          </div>

          {/* Progress Stepper */}
          <div style={{ background: 'rgba(13,26,23,0.5)', borderRadius: '14px', padding: '20px', border: '1px solid rgba(82,183,136,0.1)' }}>
            <h3 style={{ color: '#7aab90', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '16px' }}>Tracking Progress</h3>
            <OrderStepper status={order.orderStatus} />
          </div>
        </div>

        {/* Product & Payment Info */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
          <div className="card fade-in">
            <h3 style={{ color: '#7aab90', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '16px' }}>📦 Product Details</h3>
            <InfoRow label="Product" value={order.productName} />
            <InfoRow label="Quantity" value={order.quantity} />
            <InfoRow label="Unit Price" value={`₹${order.price?.toLocaleString('en-IN')}`} />
            <InfoRow label="Total Amount" value={`₹${order.totalAmount?.toLocaleString('en-IN')}`} highlight />
          </div>
          <div className="card fade-in">
            <h3 style={{ color: '#7aab90', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '16px' }}>💳 Payment & Shipping</h3>
            <InfoRow label="Payment" value={order.paymentMethod} />
            <InfoRow label="AWB Number" value={order.awbNumber} />
            <InfoRow label="Reference" value={order.referenceNumber} />
          </div>
        </div>

        {/* Customer Info */}
        <div className="card fade-in">
          <h3 style={{ color: '#7aab90', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '16px' }}>👤 Customer Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' }}>
            <InfoRow label="Name" value={order.customerName || order.userId?.name} />
            <InfoRow label="Mobile" value={order.customerMobile || order.userId?.mobile} />
            <InfoRow label="Address" value={order.customerAddress || order.userId?.address} />
          </div>
        </div>

        {/* Delivery Person */}
        {(order.deliveryPersonName || order.deliveryPersonPhone) && (
          <div className="card fade-in">
            <h3 style={{ color: '#7aab90', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '16px' }}>🏃 Delivery Person</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' }}>
              <InfoRow label="Name" value={order.deliveryPersonName || 'To be assigned'} />
              <InfoRow label="Phone" value={order.deliveryPersonPhone || 'N/A'} />
            </div>
          </div>
        )}

        {/* Feedback */}
        {order.orderStatus === 'Delivered' && !feedback && (
          <div className="card fade-in">
            <RatingForm order={order} onSubmitted={fetchOrder} />
          </div>
        )}
        {feedback && (
          <div className="card fade-in" style={{ border: '1px solid rgba(82,183,136,0.3)' }}>
            <h3 style={{ color: '#52b788', fontWeight: 700, marginBottom: '12px' }}>✅ Your Review</h3>
            <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
              {[1,2,3,4,5].map(s => <span key={s} style={{ fontSize: '20px', color: s <= feedback.rating ? '#b7e4c7' : 'rgba(82,183,136,0.2)' }}>★</span>)}
            </div>
            {feedback.feedbackMessage && <p style={{ color: '#7aab90', fontSize: '14px' }}>{feedback.feedbackMessage}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

function InfoRow({ label, value, highlight }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid rgba(82,183,136,0.08)' }}>
      <span style={{ color: '#7aab90', fontSize: '13px' }}>{label}</span>
      <span style={{ color: highlight ? '#52b788' : '#e8f5ee', fontWeight: highlight ? 800 : 500, fontSize: '13px' }}>{value || 'N/A'}</span>
    </div>
  );
}
