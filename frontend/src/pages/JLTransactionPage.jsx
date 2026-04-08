import React, { useState, useEffect } from 'react';
import api from '../api';

export default function JLTransactionPage() {
  const [data, setData] = useState([]);
  const [form, setForm] = useState({ loan_id: '', type: 'disbursement', amount: '', remarks: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => { fetchTxs(); }, []);

  const fetchTxs = async () => {
    try {
      const res = await api.get('/jl-transactions');
      setData(res.data.data);
    } catch (err) { console.error(err); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true); setMsg({ type: '', text: '' });
    try {
      await api.post('/jl-transactions', form);
      setMsg({ type: 'success', text: 'Transaction Added!' });
      setForm({ loan_id: '', type: 'disbursement', amount: '', remarks: '' });
      fetchTxs();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error processing transaction' });
    } finally { setLoading(false); }
  };

  return (
    <div style={{ padding: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '1.5rem' }}>
        Jewel Loan Transactions Log
      </h1>
      
      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Log Transaction</h2>
        <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr) auto', gap: '1rem', alignItems: 'end' }}>
          <div>
            <label className="form-label">Loan ID</label>
            <input required type="number" className="form-input" value={form.loan_id} onChange={e => setForm({...form, loan_id: e.target.value})} />
          </div>
          <div>
            <label className="form-label">Transfer Type</label>
            <select className="form-input" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                <option value="disbursement">Disbursement</option>
                <option value="repayment">Repayment</option>
            </select>
          </div>
          <div>
            <label className="form-label">Amount (₹)</label>
            <input required type="number" step="0.01" className="form-input" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
          </div>
          <div>
            <label className="form-label">Remarks</label>
            <input type="text" className="form-input" value={form.remarks} onChange={e => setForm({...form, remarks: e.target.value})} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '0.75rem 1.5rem' }}>Add</button>
        </form>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table className="table">
          <thead>
            <tr style={{ background: 'var(--primary-dark)', color: '#fff' }}>
              <th style={{ padding: '1rem' }}>Trans ID</th>
              <th style={{ padding: '1rem' }}>Linked Loan Config</th>
              <th style={{ padding: '1rem' }}>Operation</th>
              <th style={{ padding: '1rem' }}>Amount Tracked</th>
              <th style={{ padding: '1rem' }}>Remarks</th>
              <th style={{ padding: '1rem' }}>Date Computed</th>
            </tr>
          </thead>
          <tbody>
            {data.map(r => (
              <tr key={r.id}>
                <td style={{ padding: '1rem', fontWeight: 'bold' }}>TRX-{r.id}</td>
                <td style={{ padding: '1rem' }}>JL-{r.loan_id}</td>
                <td style={{ padding: '1rem' }}>
                    <span className={`badge ${r.type === 'disbursement' ? 'badge-active' : 'badge-closed'}`}>{r.type.toUpperCase()}</span>
                </td>
                <td style={{ padding: '1rem' }}>₹{r.amount}</td>
                <td style={{ padding: '1rem' }}>{r.remarks || '-'}</td>
                <td style={{ padding: '1rem' }}>{new Date(r.date).toLocaleString()}</td>
              </tr>
            ))}
            {data.length === 0 && <tr><td colSpan="6" style={{ padding: '1rem', textAlign: 'center' }}>No Transactions.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
