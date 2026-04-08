import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login, register } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import BoxIcon from '../components/BoxIcon';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', mobile: '', address: '' });
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = isRegister ? await register(form) : await login(form);
      loginUser(res.data);
      toast.success(isRegister ? 'Registered successfully!' : 'Welcome back!');
      if (res.data.user.role === 'admin') navigate('/admin/dashboard');
      else navigate('/track');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg, #0d1a17 0%, #1a3d2e 55%, #2d6a4f 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Decorative blobs */}
      <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: '350px', height: '350px', background: 'radial-gradient(circle, rgba(82,183,136,0.15) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-60px', left: '-60px', width: '280px', height: '280px', background: 'radial-gradient(circle, rgba(45,106,79,0.2) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

      <div className="fade-in" style={{ width: '100%', maxWidth: '460px', position: 'relative' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '72px', height: '72px', borderRadius: '20px',
            background: 'linear-gradient(135deg, #2d6a4f, #52b788)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '36px', margin: '0 auto 16px', boxShadow: '0 8px 24px rgba(82,183,136,0.35)'
          }}><BoxIcon size="36px" /></div>
          <h1 style={{ fontSize: '30px', fontWeight: 900, color: '#b7e4c7', marginBottom: '8px' }}>
            {isRegister ? 'Create Account' : 'Welcome Back'}
          </h1>
          <p style={{ color: '#7aab90', fontSize: '15px' }}>
            {isRegister ? 'Join the OrderTrack platform' : 'Sign in to track your orders'}
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(13, 26, 23, 0.75)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(82,183,136,0.22)',
          padding: '40px',
          borderRadius: '28px',
          boxShadow: '0 24px 48px rgba(0,0,0,0.4), 0 0 0 1px rgba(82,183,136,0.08)',
        }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {isRegister && (
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, fontSize: '13px', color: '#b7e4c7', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Full Name</label>
                <input className="input-field" required placeholder="John Doe" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
            )}

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, fontSize: '13px', color: '#b7e4c7', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email ID</label>
              <input className="input-field" type="email" required placeholder="you@example.com" value={form.email}
                autoComplete="off"
                onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, fontSize: '13px', color: '#b7e4c7', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Password</label>
              <input className="input-field" type="password" required placeholder="••••••••" value={form.password}
                autoComplete="new-password"
                onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>

            {isRegister && (
              <>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, fontSize: '13px', color: '#b7e4c7', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Mobile Number</label>
                  <input className="input-field" required placeholder="+91 9876543210" value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, fontSize: '13px', color: '#b7e4c7', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Address</label>
                  <input className="input-field" placeholder="Full delivery address" value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })} />
                </div>
              </>
            )}

            <button className="btn-track" type="submit" disabled={loading} style={{ width: '100%', marginTop: '8px', fontSize: '15px' }}>
              {loading ? 'Processing...' : isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '24px 0' }}>
            <div style={{ flex: 1, height: '1px', background: 'rgba(82,183,136,0.15)' }} />
            <span style={{ color: '#7aab90', fontSize: '12px' }}>OR</span>
            <div style={{ flex: 1, height: '1px', background: 'rgba(82,183,136,0.15)' }} />
          </div>

          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: '14px', color: '#7aab90' }}>
              {isRegister ? 'Already have an account?' : "Don't have an account?"}
              <button
                onClick={() => setIsRegister(!isRegister)}
                style={{ border: 'none', background: 'none', color: '#52b788', fontWeight: 700, marginLeft: '6px', cursor: 'pointer', fontFamily: 'inherit', fontSize: '14px' }}>
                {isRegister ? 'Sign In' : 'Register'}
              </button>
            </p>
            <div style={{ marginTop: '16px' }}>
              <Link to="/" style={{ color: '#4a7a60', textDecoration: 'none', fontSize: '13px', transition: 'color 0.2s' }}
                onMouseEnter={e => e.target.style.color = '#52b788'}
                onMouseLeave={e => e.target.style.color = '#4a7a60'}>
                ← Back to Tracking
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
