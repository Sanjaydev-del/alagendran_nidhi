import React, { useEffect, useState } from 'react';
import api from '../api';
import { Users, TrendingUp, CheckCircle, DollarSign } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard')
      .then(res => setStats(res.data))
      .catch(() => setError('Failed to load dashboard data'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-light)' }}>Loading dashboard...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;

  const cards = [
    { label: 'Total Customers', value: stats.totalCustomers, icon: <Users size={24} />, color: '#2563eb' },
    { label: 'Active Loans', value: stats.activeLoans, icon: <TrendingUp size={24} />, color: '#047857' },
    { label: 'Closed Loans', value: stats.closedLoans, icon: <CheckCircle size={24} />, color: '#6d28d9' },
    {
      label: 'Total Loan Amount',
      value: `₹${Number(stats.totalLoanAmount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`,
      icon: <DollarSign size={24} />,
      color: '#b45309'
    },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Dashboard Overview</h1>
        <span style={{ color: 'var(--text-light)', fontSize: '0.875rem' }}>Live data from database</span>
      </div>

      <div className="stats-grid">
        {cards.map(card => (
          <div key={card.label} className="stat-card" style={{
            borderLeft: `5px solid ${card.color}`,
            transition: 'transform 0.2s, box-shadow 0.2s',
            borderRadius: '0.5rem',
            padding: '1.5em',
            boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
          }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div className="stat-icon" style={{ background: `${card.color}22`, color: card.color, width: '56px', height: '56px', borderRadius: '50%', flexShrink: 0 }}>
              {card.icon}
            </div>
            <div className="stat-details" style={{ marginLeft: '1rem' }}>
              <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{card.label}</h3>
              <p style={{ color: card.color, fontSize: '1.75rem' }}>{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
        <h2 style={{ marginBottom: '0.75rem', fontSize: '1.125rem' }}>Welcome to Alagandra Gold</h2>
        <p style={{ color: 'var(--text-light)' }}>
          Manage your jewel loan operations efficiently. Use the sidebar to navigate between modules.
          All data is stored securely in the database and reflected in real-time.
        </p>
      </div>
    </div>
  );
}
