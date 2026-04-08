import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { getDashboard, getAllOrders, updateOrderStatus, createOrder, getAllUsers } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

function StatsCard({ title, value, icon, color, gradient }) {
  return (
    <div className="card" style={{ flex: '1 1 200px', position: 'relative', overflow: 'hidden', minWidth: '180px' }}>
      <div style={{ position: 'absolute', top: '-24px', right: '-24px', width: '110px', height: '110px', background: gradient, opacity: 0.12, borderRadius: '50%' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ width: '50px', height: '50px', borderRadius: '14px', background: `${color}22`, border: `1px solid ${color}33`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>
          {icon}
        </div>
        <div>
          <h3 style={{ color: 'var(--text-muted)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{title}</h3>
          <div style={{ color: 'var(--text-main)', fontSize: '28px', fontWeight: 900, marginTop: '2px' }}>{value}</div>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: 'All', search: '' });
  const [updating, setUpdating] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [users, setUsers] = useState([]);
  const [newOrder, setNewOrder] = useState({
    userId: '', productName: '', quantity: 1, price: '', paymentMethod: 'Unpaid'
  });

  const { logoutUser } = useAuth();
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, ordersRes] = await Promise.all([
        getDashboard(),
        getAllOrders(filters)
      ]);
      setStats(statsRes.data);
      setOrders(ordersRes.data.orders);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchUsers = async () => {
    try {
      const res = await getAllUsers();
      setUsers(res.data.users);
    } catch (e) {}
  };

  useEffect(() => {
    fetchData();
    fetchUsers();

    const backendUrl = import.meta.env.VITE_API_URL || 'https://order-tracking-system-r2fk.onrender.com';
    const socket = io(backendUrl);
    socket.on('dashboardUpdate', () => { fetchData(); });
    return () => socket.disconnect();
  }, [fetchData]);

  const handleLogout = () => { logoutUser(); navigate('/admin'); };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    if (!newOrder.userId || !newOrder.productName || !newOrder.price) {
      return toast.error('Please fill required fields (User, Product, Price)');
    }
    setCreating(true);
    try {
      await createOrder({ ...newOrder, quantity: Number(newOrder.quantity), price: Number(newOrder.price) });
      toast.success('Order created successfully!');
      setShowCreateModal(false);
      setNewOrder({ userId: '', productName: '', quantity: 1, price: '', paymentMethod: 'Unpaid' });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create order');
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdating(orderId);
    try {
      await updateOrderStatus({ orderId, orderStatus: newStatus });
      toast.success(`Order ${orderId} → ${newStatus}`);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdating(null);
    }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg, #0d1a17 0%, #1a3d2e 55%, #2d6a4f 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="cream-glow" style={{
        width: '72px', height: '72px', borderRadius: '20px',
        background: 'rgba(82,183,136,0.08)', border: '1px solid rgba(82,183,136,0.2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px'
      }}>⌛</div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg, #0d1a17 0%, #112216 50%, #1a3d2e 100%)', padding: '0', overflowY: 'auto' }}>

      {/* Top Bar */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '20px 40px',
        background: 'rgba(13, 26, 23, 0.7)',
        backdropFilter: 'blur(14px)',
        borderBottom: '1px solid rgba(82,183,136,0.15)',
        position: 'sticky', top: 0, zIndex: 50
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '12px',
            background: 'linear-gradient(135deg, #2d6a4f, #52b788)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px'
          }}>🛡️</div>
          <div>
            <h1 className="gradient-text" style={{ fontSize: '22px', fontWeight: 900, lineHeight: 1.1 }}>Command Center</h1>
            <p style={{ color: '#7aab90', fontSize: '12px', marginTop: '2px' }}>Real-time ecosystem oversight & order logistics</p>
          </div>
        </div>
        <button onClick={handleLogout} className="btn-danger" style={{ padding: '10px 24px', fontSize: '13px' }}>Logout</button>
      </div>

      <div style={{ padding: '40px' }}>
        <div className="fade-in">
          {/* Stats Bar */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', marginBottom: '40px' }}>
            <StatsCard title="Total Revenue" value={`₹${stats?.revenue?.toLocaleString('en-IN') || 0}`} icon="💰" color="#52b788" gradient="linear-gradient(135deg, #52b788, #2d6a4f)" />
            <StatsCard title="Total Orders" value={stats?.total || 0} icon="📦" color="#b7e4c7" gradient="linear-gradient(135deg, #b7e4c7, #52b788)" />
            <StatsCard title="Pending Orders" value={stats?.pending || 0} icon="⏳" color="#fbbf24" gradient="linear-gradient(135deg, #fbbf24, #d97706)" />
            <StatsCard title="Delivered" value={stats?.delivered || 0} icon="✅" color="#34d399" gradient="linear-gradient(135deg, #34d399, #059669)" />
            <StatsCard title="Cancelled" value={stats?.cancelled || 0} icon="🚫" color="#f87171" gradient="linear-gradient(135deg, #f87171, #b91c1c)" />
          </div>

          {/* Orders Section Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '4px', height: '26px', background: 'linear-gradient(180deg, #52b788, #2d6a4f)', borderRadius: '2px' }}></div>
              <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-main)' }}>Live Order Stream</h2>
            </div>
            <button className="btn-primary" style={{ padding: '12px 28px', fontSize: '14px', borderRadius: '14px' }} onClick={() => setShowCreateModal(true)}>
              ✨ Create New Order
            </button>
          </div>

          {/* Filters */}
          <div className="glass" style={{ marginBottom: '28px', padding: '20px', borderRadius: '18px', display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ flex: 1, position: 'relative', minWidth: '200px' }}>
              <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '16px' }}>🔍</span>
              <input className="input-field" placeholder="Search by ID, AWB, Mobile..." style={{ paddingLeft: '46px' }}
                value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
            </div>
            <select className="input-field" style={{ width: '220px' }}
              value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
              <option value="All">All Statuses</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Packed">Packed</option>
              <option value="Shipped">Shipped</option>
              <option value="Out For Delivery">Out For Delivery</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          {/* Table */}
          <div className="table-container fade-in">
            {orders.length === 0 ? (
              <div style={{ padding: '80px', textAlign: 'center', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
                <p style={{ fontSize: '16px', fontWeight: 500 }}>No orders found in the system.</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Order Identifier</th>
                    <th>Customer</th>
                    <th>Value</th>
                    <th>Status</th>
                    <th>Feedback</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order._id}>
                      <td>
                        <div style={{ fontWeight: 800, color: '#b7e4c7', fontSize: '15px' }}>#{order.orderId}</div>
                        <div style={{ fontSize: '11px', color: '#7aab90', marginTop: '4px', letterSpacing: '0.04em' }}>AWB: {order.awbNumber}</div>
                        <div style={{ fontSize: '13px', color: '#52b788', marginTop: '4px', fontWeight: 600 }}>{order.productName} (x{order.quantity})</div>
                      </td>
                      <td>
                        <div style={{ color: '#e8f5ee', fontWeight: 600 }}>{order.customerName || order.userId?.name}</div>
                        <div style={{ fontSize: '12px', color: '#7aab90', marginTop: '2px' }}>{order.customerMobile || order.userId?.mobile}</div>
                      </td>
                      <td>
                        <div style={{ color: '#b7e4c7', fontWeight: 800, fontSize: '16px' }}>₹{order.totalAmount?.toLocaleString('en-IN')}</div>
                        <span className={`badge ${order.paymentMethod === 'Paid' ? 'badge-paid' : order.paymentMethod === 'Unpaid' ? 'badge-unpaid' : 'badge-cod'}`} style={{ marginTop: '6px', fontSize: '10px' }}>{order.paymentMethod}</span>
                      </td>
                      <td>
                        {order.orderStatus === 'Cancelled' ? (
                          <span className="badge badge-cancelled" style={{ padding: '6px 16px' }}>Cancelled</span>
                        ) : (
                          <select className={`input-field badge badge-${order.orderStatus.toLowerCase().split(' ')[0]}`} style={{ width: '100%', maxWidth: '160px', paddingRight: '32px' }}
                            value={order.orderStatus}
                            disabled={updating === order.orderId}
                            onChange={(e) => handleStatusChange(order.orderId, e.target.value)}>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Packed">Packed</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Out For Delivery">Out For Delivery</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                        )}
                      </td>
                      <td>
                        {order.feedback ? (
                          <div style={{ background: 'rgba(82,183,136,0.06)', padding: '10px 14px', borderRadius: '12px', border: '1px solid rgba(82,183,136,0.12)' }}>
                            <div style={{ color: '#b7e4c7', fontSize: '12px', marginBottom: '4px' }}>
                              {'★'.repeat(order.feedback.rating)}{'☆'.repeat(5 - order.feedback.rating)}
                            </div>
                            {order.feedback.feedbackMessage && <div style={{ fontSize: '12px', color: '#7aab90', fontStyle: 'italic' }}>"{order.feedback.feedbackMessage}"</div>}
                          </div>
                        ) : (
                          <span style={{ color: '#7aab90', fontSize: '12px', opacity: 0.5 }}>Pending</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Create Order Modal */}
      {showCreateModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(5,12,9,0.9)', backdropFilter: 'blur(14px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="card fade-in cream-glow" style={{ width: '100%', maxWidth: '540px', padding: '40px', background: 'rgba(10,20,16,0.92)', border: '1px solid rgba(82,183,136,0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#b7e4c7' }}>Deploy New Order</h2>
              <button onClick={() => setShowCreateModal(false)} style={{ background: 'rgba(82,183,136,0.08)', border: '1px solid rgba(82,183,136,0.2)', color: '#7aab90', cursor: 'pointer', fontSize: '16px', width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
            </div>

            <form onSubmit={handleCreateOrder} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div>
                <label style={{ fontSize: '12px', color: '#7aab90', marginBottom: '8px', display: 'block', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Customer</label>
                <select className="input-field" value={newOrder.userId} onChange={e => setNewOrder({...newOrder, userId: e.target.value})} required>
                  <option value="">-- Select Registered User --</option>
                  {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
                </select>
                {users.length === 0 && <p style={{fontSize: '11px', color:'#fbbf24', marginTop:'6px'}}>No users found. Register a customer first.</p>}
              </div>

              <div>
                <label style={{ fontSize: '12px', color: '#7aab90', marginBottom: '8px', display: 'block', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Product Name</label>
                <input className="input-field" placeholder="e.g. Wireless Earbuds Pro" value={newOrder.productName} onChange={e => setNewOrder({...newOrder, productName: e.target.value})} required />
              </div>

              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '12px', color: '#7aab90', marginBottom: '8px', display: 'block', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Quantity</label>
                  <input className="input-field" type="number" min="1" value={newOrder.quantity} onChange={e => setNewOrder({...newOrder, quantity: e.target.value})} required />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '12px', color: '#7aab90', marginBottom: '8px', display: 'block', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Unit Price (₹)</label>
                  <input className="input-field" type="number" min="0" value={newOrder.price} onChange={e => setNewOrder({...newOrder, price: e.target.value})} required />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', color: '#7aab90', marginBottom: '8px', display: 'block', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Payment Method</label>
                <select className="input-field" value={newOrder.paymentMethod} onChange={e => setNewOrder({...newOrder, paymentMethod: e.target.value})}>
                  <option value="Unpaid">Unpaid (Invoice)</option>
                  <option value="Paid">Paid (Prepaid)</option>
                  <option value="COD">Cash on Delivery</option>
                </select>
              </div>

              <div style={{ marginTop: '12px' }}>
                <button type="submit" className="btn-primary" style={{ width: '100%', height: '52px', borderRadius: '14px', fontSize: '15px' }} disabled={creating}>
                  {creating ? 'Creating Order...' : '✨ Finalize & Deploy Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
