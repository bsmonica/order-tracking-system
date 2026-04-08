const STATUSES = ['Confirmed', 'Packed', 'Shipped', 'Out For Delivery', 'Delivered'];

const STATUS_ICONS = {
  'Confirmed': '✅',
  'Packed': '📦',
  'Shipped': '🚚',
  'Out For Delivery': '🏃',
  'Delivered': '🎉',
  'Cancelled': '❌',
};

const STATUS_COLORS = {
  'Confirmed': '#818cf8',
  'Packed': '#fbbf24',
  'Shipped': '#22d3ee',
  'Out For Delivery': '#fb923c',
  'Delivered': '#4ade80',
  'Cancelled': '#f87171',
};

export default function OrderStepper({ status }) {
  if (status === 'Cancelled') {
    return (
      <div style={{ textAlign: 'center', padding: '32px 16px' }}>
        <div style={{ fontSize: '48px', marginBottom: '12px' }}>❌</div>
        <div style={{ color: '#f87171', fontWeight: 700, fontSize: '20px' }}>Order Cancelled</div>
        <div style={{ color: '#64748b', fontSize: '14px', marginTop: '6px' }}>This order has been cancelled.</div>
      </div>
    );
  }

  const currentIndex = STATUSES.indexOf(status);

  return (
    <div style={{ padding: '16px 0' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', overflowX: 'auto', gap: 0 }}>
        {STATUSES.map((step, i) => {
          const done = i < currentIndex;
          const active = i === currentIndex;
          const color = active ? STATUS_COLORS[step] : done ? '#4ade80' : '#334155';
          const textColor = done || active ? '#e2e8f0' : '#475569';

          return (
            <div key={step} style={{ display: 'flex', alignItems: 'flex-start', flex: 1, minWidth: '100px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                {/* Circle */}
                <div style={{
                  width: '48px', height: '48px', borderRadius: '50%',
                  background: active ? `linear-gradient(135deg, ${color}, ${color}cc)` : done ? '#22c55e22' : '#1e293b',
                  border: `2px solid ${color}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '20px',
                  boxShadow: active ? `0 0 20px ${color}66` : 'none',
                  transition: 'all 0.4s',
                  position: 'relative', zIndex: 1,
                }}>
                  {done ? '✓' : STATUS_ICONS[step]}
                </div>
                {/* Label */}
                <div style={{ marginTop: '10px', textAlign: 'center', color: textColor, fontSize: '11px', fontWeight: active ? 700 : 500, maxWidth: '90px' }}>
                  {step}
                </div>
                {active && (
                  <div style={{ marginTop: '4px', background: color, borderRadius: '4px', padding: '2px 6px', fontSize: '10px', fontWeight: 700, color: '#0f172a' }}>
                    CURRENT
                  </div>
                )}
              </div>

              {/* Connector line */}
              {i < STATUSES.length - 1 && (
                <div style={{
                  height: '2px', flex: 1, marginTop: '23px',
                  background: done ? 'linear-gradient(90deg, #22c55e, #22c55e)' : '#1e293b',
                  transition: 'background 0.4s',
                  minWidth: '20px',
                }} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
