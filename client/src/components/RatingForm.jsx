import { useState } from 'react';
import { submitFeedback } from '../services/api';
import toast from 'react-hot-toast';

export default function RatingForm({ order, onSubmitted }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (order.orderStatus !== 'Delivered') return null;

  const handleSubmit = async () => {
    if (!rating) return toast.error('Please select a rating');
    setLoading(true);
    try {
      await submitFeedback({ orderId: order.orderId, rating, feedbackMessage });
      toast.success('Thank you for your feedback! ⭐');
      setSubmitted(true);
      if (onSubmitted) onSubmitted();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div style={{ textAlign: 'center', padding: '24px', background: 'rgba(34,197,94,0.1)', borderRadius: '12px', border: '1px solid rgba(34,197,94,0.3)' }}>
        <div style={{ fontSize: '36px', marginBottom: '8px' }}>🎉</div>
        <div style={{ color: '#4ade80', fontWeight: 700, fontSize: '16px' }}>Feedback Submitted!</div>
        <div style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>Your review has been saved. Thank you!</div>
      </div>
    );
  }

  return (
    <div style={{ background: 'rgba(99,102,241,0.05)', borderRadius: '12px', border: '1px solid rgba(99,102,241,0.2)', padding: '20px' }}>
      <h3 style={{ color: '#e2e8f0', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        ⭐ Rate Your Experience
      </h3>

      {/* Stars */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button key={star} onClick={() => setRating(star)}
            onMouseEnter={() => setHover(star)} onMouseLeave={() => setHover(0)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '32px', padding: '4px', transition: 'transform 0.15s',
              transform: (hover || rating) >= star ? 'scale(1.2)' : 'scale(1)',
              color: (hover || rating) >= star ? '#fbbf24' : '#334155' }}>
            ★
          </button>
        ))}
        {rating > 0 && <span style={{ marginLeft: '8px', color: '#fbbf24', fontWeight: 600, alignSelf: 'center' }}>
          {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent!'][rating]}
        </span>}
      </div>

      {/* Feedback Text */}
      <textarea style={{ width: '100%', minHeight: '80px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#e2e8f0', padding: '10px 12px', fontSize: '14px', resize: 'vertical', outline: 'none' }}
        placeholder="Share your experience (optional)..." value={feedbackMessage}
        onChange={(e) => setFeedbackMessage(e.target.value)} />

      <button className="btn-primary" onClick={handleSubmit} disabled={loading}
        style={{ marginTop: '12px', opacity: loading ? 0.7 : 1 }}>
        {loading ? 'Submitting...' : 'Submit Review'}
      </button>
    </div>
  );
}
