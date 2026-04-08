import React, { useEffect, useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { Eye, RefreshCw } from 'lucide-react';

export default function LoanListPage() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  const fetchLoans = () => {
    setLoading(true);
    api.get('/loans')
      .then(res => setLoans(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchLoans(); }, []);

  const filtered = loans.filter(l => filter === 'all' ? true : l.status === filter);

  return (
    <div>
      <div className="page-header">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Loan Records</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-outline" onClick={fetchLoans}><RefreshCw size={16} /> Refresh</button>
          <button className="btn btn-primary" onClick={() => navigate('/loans/new')}>+ New Loan</button>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
          {['all', 'active', 'closed'].map(f => (
            <button key={f} className={filter === f ? 'btn btn-primary' : 'btn btn-outline'}
              style={{ padding: '0.35rem 1rem', textTransform: 'capitalize', fontSize: '0.875rem' }}
              onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-light)' }}>Loading loans...</div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Loan ID</th>
                  <th>Customer</th>
                  <th>Weight (g)</th>
                  <th>Net Wt (g)</th>
                  <th>Loan Amount</th>
                  <th>Interest %</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={9} style={{ textAlign: 'center', color: 'var(--text-light)', padding: '2rem' }}>No loans found.</td></tr>
                ) : filtered.map(l => (
                  <tr key={l.id}>
                    <td><strong>#{l.id}</strong></td>
                    <td>{l.customer_name}</td>
                    <td>{l.jewel_weight}</td>
                    <td>{l.net_weight}</td>
                    <td style={{ fontWeight: 600 }}>₹{Number(l.loan_amount).toLocaleString('en-IN')}</td>
                    <td>{l.interest_rate}%</td>
                    <td>
                      <span className={`badge badge-${l.status}`}>{l.status}</span>
                    </td>
                    <td style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>
                      {new Date(l.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td>
                      <button className="btn btn-outline" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                        onClick={() => navigate(`/loans/${l.id}`)}>
                        <Eye size={14} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
