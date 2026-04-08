import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminLoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login(form);
      if (res.data.user.role !== 'admin') {
        throw new Error('Access denied. Administrator credentials required.');
      }
      loginUser(res.data);
      toast.success('Administrator access granted!');
      navigate('/admin/dashboard');
    } catch (err) {
      toast.error(err.message || err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg, #0d1a17 0%, #0f2318 50%, #1a3d2e 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Decorative glows */}
      <div style={{ position: 'absolute', top: '-100px', left: '50%', transform: 'translateX(-50%)', width: '500px', height: '300px', background: 'radial-gradient(ellipse, rgba(45,106,79,0.18) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-80px', right: '-80px', width: '320px', height: '320px', background: 'radial-gradient(circle, rgba(82,183,136,0.1) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

      <div className="fade-in" style={{ width: '100%', maxWidth: '440px', position: 'relative' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '76px', height: '76px', borderRadius: '22px',
            background: 'linear-gradient(135deg, #1a3d2e, #2d6a4f)',
            border: '1px solid rgba(82,183,136,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '38px', margin: '0 auto 18px',
            boxShadow: '0 8px 32px rgba(82,183,136,0.2), 0 0 0 1px rgba(82,183,136,0.12)',
          }}>🛡️</div>
          <h1 style={{ fontSize: '30px', fontWeight: 900, color: '#b7e4c7', marginBottom: '8px', letterSpacing: '-0.01em' }}>
            Admin Portal
          </h1>
          <p style={{ color: '#7aab90', fontSize: '14px' }}>Restricted access — administrators only</p>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(10, 20, 16, 0.85)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(82,183,136,0.2)',
          padding: '40px',
          borderRadius: '28px',
          boxShadow: '0 32px 64px rgba(0,0,0,0.5), 0 0 40px rgba(45,106,79,0.08)',
        }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, fontSize: '13px', color: '#b7e4c7', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Admin Email</label>
              <input className="input-field" type="email" required placeholder="admin@example.com" value={form.email}
                autoComplete="off"
                onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, fontSize: '13px', color: '#b7e4c7', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Password</label>
              <input className="input-field" type="password" required placeholder="••••••••" value={form.password}
                autoComplete="new-password"
                onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>

            <button type="submit" disabled={loading} style={{
              width: '100%',
              marginTop: '8px',
              padding: '15px',
              borderRadius: '14px',
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontWeight: 800,
              fontSize: '15px',
              fontFamily: 'inherit',
              letterSpacing: '0.02em',
              background: loading ? 'rgba(45,106,79,0.4)' : 'linear-gradient(135deg, #2d6a4f 0%, #52b788 100%)',
              color: '#ffffff',
              boxShadow: loading ? 'none' : '0 6px 20px rgba(82,183,136,0.35)',
              transition: 'all 0.2s',
              opacity: loading ? 0.7 : 1,
            }}
              onMouseEnter={e => { if (!loading) { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 10px 28px rgba(82,183,136,0.5)'; }}}
              onMouseLeave={e => { e.target.style.transform = 'none'; e.target.style.boxShadow = '0 6px 20px rgba(82,183,136,0.35)'; }}>
              {loading ? '🔐 Authenticating...' : '⚡ Access Command Portal'}
            </button>
          </form>

          {/* Footer */}
          <div style={{ textAlign: 'center', marginTop: '28px', paddingTop: '24px', borderTop: '1px solid rgba(82,183,136,0.1)' }}>
            <Link to="/" style={{ color: '#4a7a60', textDecoration: 'none', fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '6px', transition: 'color 0.2s' }}
              onMouseEnter={e => e.target.style.color = '#52b788'}
              onMouseLeave={e => e.target.style.color = '#4a7a60'}>
              ← Return to Tracking
            </Link>
          </div>
        </div>

        {/* Security note */}
        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '12px', color: 'rgba(122,171,144,0.4)' }}>
          🔒 Secured connection · Admin access only
        </p>
      </div>
    </div>
  );
}
