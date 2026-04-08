import React, { useState, useEffect } from 'react';
import api from '../api';

export default function TermDepositsPage() {
  const [deposits, setDeposits] = useState([]);
  const [form, setForm] = useState({ customer_id: '', amount: '', duration_months: '', interest_rate: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => { fetchDeposits(); }, []);

  const fetchDeposits = async () => {
    try {
      const res = await api.get('/term-deposits');
      setDeposits(res.data.data);
    } catch (err) { console.error(err); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true); setMsg({ type: '', text: '' });
    try {
      const res = await api.post('/term-deposits', form);
      setMsg({ type: 'success', text: `Term deposit created! Expected Final Payout: ₹${res.data.expected_payout}` });
      setForm({ customer_id: '', amount: '', duration_months: '', interest_rate: '' });
      fetchDeposits();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error creating FD' });
    } finally { setLoading(false); }
  };

  const closeDeposit = async (id) => {
    if(!window.confirm("Are you sure you want to CLOSE this Term Deposit?")) return;
    try {
      await api.put(`/term-deposits/${id}/close`);
      fetchDeposits();
    } catch(err) {
      alert(err.response?.data?.message || 'Error closing FD');
    }
  };

  return (
    <div style={{ padding: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '1.5rem' }}>
        Term Deposits (Fixed Deposits)
      </h1>
      
      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Create Term Deposit</h2>
        <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr) auto', gap: '1rem', alignItems: 'end' }}>
          <div>
            <label className="form-label">Customer ID</label>
            <input required type="number" className="form-input" value={form.customer_id} onChange={e => setForm({...form, customer_id: e.target.value})} />
          </div>
          <div>
            <label className="form-label">Amount (₹)</label>
            <input required type="number" className="form-input" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
          </div>
          <div>
            <label className="form-label">Duration (Months)</label>
            <input required type="number" className="form-input" value={form.duration_months} onChange={e => setForm({...form, duration_months: e.target.value})} />
          </div>
          <div>
            <label className="form-label">Annual Interest Rate (%)</label>
            <input required type="number" step="0.01" className="form-input" value={form.interest_rate} onChange={e => setForm({...form, interest_rate: e.target.value})} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '0.75rem 1.5rem' }}>Open FD</button>
        </form>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table className="table">
          <thead>
            <tr style={{ background: 'var(--primary-dark)', color: '#fff' }}>
              <th style={{ padding: '1rem' }}>FD ID</th>
              <th style={{ padding: '1rem' }}>Customer</th>
              <th style={{ padding: '1rem' }}>Prinicpal</th>
              <th style={{ padding: '1rem' }}>Maturity Term</th>
              <th style={{ padding: '1rem' }}>Start Date</th>
              <th style={{ padding: '1rem' }}>Maturity Date</th>
              <th style={{ padding: '1rem' }}>Status</th>
              <th style={{ padding: '1rem' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {deposits.map(d => (
              <tr key={d.id}>
                <td style={{ padding: '1rem', fontWeight: 'bold' }}>FD-{d.id}</td>
                <td style={{ padding: '1rem' }}>{d.customer_name}</td>
                <td style={{ padding: '1rem' }}>₹{d.amount} @ {d.interest_rate}%</td>
                <td style={{ padding: '1rem' }}>{d.duration_months} Months</td>
                <td style={{ padding: '1rem' }}>{new Date(d.start_date).toLocaleDateString()}</td>
                <td style={{ padding: '1rem', color: 'red', fontWeight: 'bold' }}>{new Date(d.maturity_date).toLocaleDateString()}</td>
                <td style={{ padding: '1rem' }}>
                  <span className={`badge ${d.status === 'active' ? 'badge-active' : 'badge-closed'}`}>{d.status.toUpperCase()}</span>
                </td>
                <td style={{ padding: '1rem' }}>
                  {d.status === 'active' && <button onClick={() => closeDeposit(d.id)} className="btn btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}>Mark Closed</button>}
                </td>
              </tr>
            ))}
            {deposits.length === 0 && <tr><td colSpan="8" style={{ padding: '1rem', textAlign: 'center' }}>No Active Deposits.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
