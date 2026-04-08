import React, { useEffect, useState } from 'react';
import api from '../api';
import { RefreshCw } from 'lucide-react';

export default function StockPage() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: 'active', search: '' });

  const fetchLoans = () => {
    setLoading(true);
    api.get('/loans')
      .then(res => setLoans(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchLoans(); }, []);

  const filtered = loans.filter(l => {
    const matchStatus = filters.status === 'all' ? true : l.status === filters.status;
    const matchSearch = filters.search
      ? l.customer_name.toLowerCase().includes(filters.search.toLowerCase()) || String(l.id).includes(filters.search)
      : true;
    return matchStatus && matchSearch;
  });

  const totalWeight = filtered.reduce((a, l) => a + parseFloat(l.jewel_weight || 0), 0);
  const totalAmount = filtered.reduce((a, l) => a + parseFloat(l.loan_amount || 0), 0);

  return (
    <div>
      <div className="page-header">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>JL Stock Register</h1>
        <button className="btn btn-outline" onClick={fetchLoans}><RefreshCw size={16} /> Refresh</button>
      </div>

      {/* Summary Tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Records', value: filtered.length, color: '#2563eb' },
          { label: 'Total Jewel Weight', value: `${totalWeight.toFixed(2)} g`, color: '#047857' },
          { label: 'Total Loan Value', value: `₹${totalAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, color: '#b45309' },
        ].map(t => (
          <div key={t.label} className="stat-card" style={{ borderLeft: `4px solid ${t.color}` }}>
            <div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>{t.label}</p>
              <p style={{ fontWeight: 700, fontSize: '1.35rem', color: t.color }}>{t.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
          <input
            className="form-input"
            placeholder="Search by name or loan ID..."
            value={filters.search}
            onChange={e => setFilters({ ...filters, search: e.target.value })}
            style={{ maxWidth: '260px' }}
          />
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {['all', 'active', 'closed'].map(s => (
              <button key={s} className={filters.status === s ? 'btn btn-primary' : 'btn btn-outline'}
                style={{ padding: '0.35rem 1rem', textTransform: 'capitalize', fontSize: '0.875rem' }}
                onClick={() => setFilters({ ...filters, status: s })}>{s}</button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-light)' }}>Loading stock data...</div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Loan #</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Jewel Wt (g)</th>
                  <th>Net Wt (g)</th>
                  <th>Gold Rate</th>
                  <th>Loan Amount</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={9} style={{ textAlign: 'center', color: 'var(--text-light)', padding: '2rem' }}>No stock records found.</td>
                  </tr>
                ) : filtered.map(l => (
                  <tr key={l.id}>
                    <td><strong>#{l.id}</strong></td>
                    <td>{l.customer_name}</td>
                    <td style={{ color: 'var(--text-light)' }}>{l.customer_phone}</td>
                    <td style={{ fontWeight: 500 }}>{l.jewel_weight}</td>
                    <td>{l.net_weight}</td>
                    <td>₹{Number(l.gold_rate_per_gram).toLocaleString('en-IN')}</td>
                    <td style={{ fontWeight: 600, color: 'var(--primary)' }}>₹{Number(l.loan_amount).toLocaleString('en-IN')}</td>
                    <td style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>
                      {new Date(l.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td>
                      <span className={`badge badge-${l.status}`}>{l.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
              {filtered.length > 0 && (
                <tfoot>
                  <tr style={{ background: '#f0fdf4', fontWeight: 600 }}>
                    <td colSpan={3}>Total</td>
                    <td>{totalWeight.toFixed(2)} g</td>
                    <td colSpan={2}></td>
                    <td>₹{totalAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</td>
                    <td colSpan={2}></td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
