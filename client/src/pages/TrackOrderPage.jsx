import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { searchOrder } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import BoxIcon from '../components/BoxIcon';

export default function TrackOrderPage() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return toast.error('Please enter a search value');
    setLoading(true);
    setSearched(false);
    try {
      const res = await searchOrder(query.trim());
      setResults(res.data.orders);
      setSearched(true);
    } catch (err) {
      setResults([]);
      setSearched(true);
      if (err.response?.status !== 404) toast.error('Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      'Confirmed': 'badge-confirmed', 'Packed': 'badge-packed', 'Shipped': 'badge-shipped',
      'Out For Delivery': 'badge-out', 'Delivered': 'badge-delivered', 'Cancelled': 'badge-cancelled'
    };
    return map[status] || 'badge-confirmed';
  };

  const handleLogout = () => { logoutUser(); navigate('/'); };

  return (
    <div style={{ minHeight: '100vh', color: 'var(--text-light)' }}>
      {/* Navbar */}
      <nav className="navbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '12px',
            background: 'linear-gradient(135deg, #2d6a4f, #52b788)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px'
          }}><BoxIcon size="20px" /></div>
          <span style={{ fontWeight: 800, fontSize: '20px', letterSpacing: '-0.02em', color: '#b7e4c7' }}>OrderTrack</span>
        </div>
        <div className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          {user ? (
            <button onClick={handleLogout} className="nav-link" style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>Sign Out</button>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <a href="/admin" target="_blank" rel="noopener noreferrer" style={{
                color: '#0d1a17', background: 'linear-gradient(135deg, #52b788, #b7e4c7)',
                padding: '8px 20px', borderRadius: '99px', fontWeight: 700, fontSize: '14px',
                textDecoration: 'none', transition: 'box-shadow 0.2s, transform 0.2s',
                boxShadow: '0 4px 12px rgba(82,183,136,0.3)'
              }}
                onMouseEnter={e => { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 8px 20px rgba(82,183,136,0.45)'; }}
                onMouseLeave={e => { e.target.style.transform = 'none'; e.target.style.boxShadow = '0 4px 12px rgba(82,183,136,0.3)'; }}>
                Admin ↗
              </a>
            </>
          )}
        </div>
      </nav>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '80px 24px', textAlign: 'center' }}>
        {/* Hero Section */}
        <div className="fade-in">
          <h1 className="hero-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>Track Your Order <BoxIcon size="1em" /></h1>
          <p className="hero-subtitle">Enter your order ID or tracking details to get real-time updates on your package.</p>
        </div>

        {/* Search Bar */}
        <div className="fade-in" style={{ marginBottom: '80px' }}>
          <form onSubmit={handleSearch} className="search-container">
            <input
              type="text"
              className="search-input"
              placeholder="Order ID / AWB / Mobile / Reference Number"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="btn-track" disabled={loading}>
              {loading ? 'Searching...' : 'Track Order'}
            </button>
          </form>
        </div>

        {/* Search Results */}
        {searched && (
          <div className="fade-in" style={{ marginBottom: '80px', textAlign: 'left' }}>
            {results.length === 0 ? (
              <div style={{
                textAlign: 'center', padding: '48px',
                background: 'rgba(13,26,23,0.6)', borderRadius: '24px',
                border: '1px solid rgba(82,183,136,0.15)', backdropFilter: 'blur(10px)'
              }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>🔍</div>
                <h3 style={{ color: '#b7e4c7', marginBottom: '8px' }}>No orders found for "{query}"</h3>
                <p style={{ color: '#7aab90' }}>Please check your tracking number and try again.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '16px' }}>
                {results.map((order) => (
                  <div key={order._id} className="card" onClick={() => navigate(`/orders/${order._id}`)}
                    style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                      <div style={{
                        width: '52px', height: '52px', borderRadius: '14px',
                        background: 'linear-gradient(135deg, rgba(45,106,79,0.5), rgba(82,183,136,0.3))',
                        border: '1px solid rgba(82,183,136,0.25)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px'
                      }}><BoxIcon size="26px" /></div>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '17px', color: '#e8f5ee', marginBottom: '4px' }}>Order #{order.orderId}</div>
                        <div style={{ fontSize: '13px', color: '#7aab90' }}>AWB: {order.awbNumber}</div>
                        <div className={`badge ${getStatusBadge(order.orderStatus)}`} style={{ marginTop: '8px', display: 'inline-block' }}>{order.orderStatus}</div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 800, fontSize: '18px', color: '#b7e4c7' }}>₹{order.totalAmount}</div>
                      <div style={{ color: '#52b788', fontWeight: 700, marginTop: '8px', fontSize: '13px' }}>VIEW DETAILS →</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Features Section */}
        {!searched && (
          <div className="fade-in" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', maxWidth: '900px', margin: '0 auto' }}>
            <div className="feature-card">
              <div className="feature-icon">🔍</div>
              <h3 className="feature-title">Real-Time Tracking</h3>
              <p className="feature-desc">Track any order instantly using your Order ID, AWB number, mobile, or reference number.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🧾</div>
              <h3 className="feature-title">Invoice Download</h3>
              <p className="feature-desc">Download a professional PDF invoice for any delivered order with one click.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔔</div>
              <h3 className="feature-title">Live Status Alerts</h3>
              <p className="feature-desc">Get instant notifications when your order status changes — from packed to out for delivery.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⭐</div>
              <h3 className="feature-title">Delivery Ratings</h3>
              <p className="feature-desc">Rate and review your delivery experience after your order is successfully delivered.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">❌</div>
              <h3 className="feature-title">Easy Cancellation</h3>
              <p className="feature-desc">Cancel your order anytime before it's shipped with a single tap — no hassle.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🛡️</div>
              <h3 className="feature-title">Secure & Private</h3>
              <p className="feature-desc">Your orders and personal information are protected with JWT-based authentication.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
