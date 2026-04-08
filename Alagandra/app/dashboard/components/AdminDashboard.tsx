'use client';

import { useState, useEffect } from 'react';
import { Users, Landmark, UsersRound, IndianRupee, RefreshCw, ShieldAlert, BadgeCheck } from 'lucide-react';

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState({ customers: 0, users: 0, activeLoans: 0, totalLoanAmount: 0 });
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const [metricsRes, usersRes] = await Promise.all([
        fetch('/api/admin/metrics'),
        fetch('/api/admin/users')
      ]);

      if (!metricsRes.ok || !usersRes.ok) throw new Error('Failed to fetch data');

      const metricsData = await metricsRes.json();
      const usersData = await usersRes.json();

      setMetrics(metricsData);
      setUsers(usersData.users);
    } catch (err: any) {
      setError(err.message || 'Error communicating with server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b' }}>
        <RefreshCw className="animate-spin" size={32} style={{ marginBottom: '1rem', color: '#0ea5e9' }} />
        <p>Loading Admin Space...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '2rem', background: '#fee2e2', borderRadius: '12px', color: '#b91c1c', border: '1px solid #f87171' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 0 }}>
          <ShieldAlert size={20} /> Access Error
        </h3>
        <p>{error}</p>
        <button onClick={fetchDashboardData} style={{ background: '#b91c1c', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer', marginTop: '1rem' }}>
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
        <MetricCard label="Total Customers" value={metrics.customers} icon={<UsersRound size={24} />} color="#0ea5e9" bg="#e0f2fe" />
        <MetricCard label="Active JL Accounts" value={metrics.activeLoans} icon={<Landmark size={24} />} color="#10b981" bg="#d1fae5" />
        <MetricCard label="Total Capital Deployed" value={`₹${metrics.totalLoanAmount.toLocaleString('en-IN')}`} icon={<IndianRupee size={24} />} color="#8b5cf6" bg="#ede9fe" />
        <MetricCard label="System Personnel" value={metrics.users} icon={<Users size={24} />} color="#f59e0b" bg="#fef3c7" />
      </div>

      {/* Database View Row */}
      <div style={{ background: 'white', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
             System Authorization Ledger
          </h3>
          <button onClick={fetchDashboardData} style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ background: '#f8fafc', color: '#475569', fontSize: '0.875rem' }}>
              <tr>
                <th style={{ padding: '1rem', borderBottom: '2px solid #e2e8f0' }}>System ID</th>
                <th style={{ padding: '1rem', borderBottom: '2px solid #e2e8f0' }}>Personnel Name</th>
                <th style={{ padding: '1rem', borderBottom: '2px solid #e2e8f0' }}>Contact Reference</th>
                <th style={{ padding: '1rem', borderBottom: '2px solid #e2e8f0' }}>Clearance Level</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '1rem', fontSize: '0.875rem', color: '#64748b', fontWeight: 500 }}>{u.user_id}</td>
                  <td style={{ padding: '1rem', color: '#0f172a', fontWeight: 600 }}>{u.name}</td>
                  <td style={{ padding: '1rem', color: '#475569', fontSize: '0.875rem' }}>{u.email}</td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ 
                      padding: '0.25rem 0.75rem', 
                      borderRadius: '9999px', 
                      fontSize: '0.75rem', 
                      fontWeight: 700, 
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      background: u.role === 'SUPER_ADMIN' ? '#ffedd5' : u.role === 'ADMIN' ? '#dbeafe' : '#f1f5f9',
                      color: u.role === 'SUPER_ADMIN' ? '#ea580c' : u.role === 'ADMIN' ? '#2563eb' : '#64748b'
                     }}>
                      {u.role === 'SUPER_ADMIN' && <BadgeCheck size={12}/>}
                      {u.role}
                    </span>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>No system personnel found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
    </div>
  );
}

function MetricCard({ label, value, icon, color, bg }: any) {
  return (
    <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
      <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: bg, color: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: '0.875rem', color: '#64748b', fontWeight: 500, marginBottom: '0.25rem' }}>{label}</div>
        <div style={{ fontSize: '1.5rem', color: '#0f172a', fontWeight: 700 }}>{value}</div>
      </div>
    </div>
  );
}
