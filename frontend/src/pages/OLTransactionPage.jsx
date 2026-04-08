import React, { useState, useEffect } from 'react';
import api from '../api';

export default function OLTransactionPage() {
  const [data, setData] = useState([]);
  const [form, setForm] = useState({ loan_type: '', customer_id: '', type: 'disbursement', amount: '', remarks: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => { fetchTxs(); }, []);

  const fetchTxs = async () => {
    try {
      const res = await api.get('/ol-transactions');
      setData(res.data.data);
    } catch (err) { console.error(err); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true); setMsg({ type: '', text: '' });
    try {
      await api.post('/ol-transactions', form);
      setMsg({ type: 'success', text: 'Other Loan Transaction Indexed Successfully!' });
      setForm({ loan_type: '', customer_id: '', type: 'disbursement', amount: '', remarks: '' });
      fetchTxs();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error pushing transaction block' });
    } finally { setLoading(false); }
  };

  return (
    <div style={{ padding: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '1.5rem' }}>
        Agnostic Dynamic Loans (OL Transactions)
      </h1>
      
      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Map Dynamic Transaction Payload</h2>
        <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr) auto', gap: '1rem', alignItems: 'end' }}>
          <div>
            <label className="form-label">Category (Custom)</label>
            <input required type="text" className="form-input" value={form.loan_type} onChange={e => setForm({...form, loan_type: e.target.value})} placeholder="e.g. Vehicle, Personal" />
          </div>
          <div>
            <label className="form-label">Customer ID Map</label>
            <input required type="number" className="form-input" value={form.customer_id} onChange={e => setForm({...form, customer_id: e.target.value})} />
          </div>
          <div>
            <label className="form-label">Transfer Type Route</label>
            <select className="form-input" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                <option value="disbursement">Disbursement Queue (DR)</option>
                <option value="repayment">Repayment Queue (CR)</option>
            </select>
          </div>
          <div>
            <label className="form-label">Funds Flux (₹)</label>
            <input required type="number" step="0.01" className="form-input" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
          </div>
          <div>
            <label className="form-label">Dynamic Remarks Field</label>
            <input type="text" className="form-input" value={form.remarks} onChange={e => setForm({...form, remarks: e.target.value})} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '0.75rem 1.5rem', gridColumn: '1 / -1' }}>Commit Sequence</button>
        </form>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table className="table">
          <thead>
            <tr style={{ background: 'var(--primary-dark)', color: '#fff' }}>
              <th style={{ padding: '1rem' }}>Flux ID Node</th>
              <th style={{ padding: '1rem' }}>Category String Map</th>
              <th style={{ padding: '1rem' }}>Customer Linked</th>
              <th style={{ padding: '1rem' }}>Directional Route</th>
              <th style={{ padding: '1rem' }}>Monetary Diff Tracked</th>
              <th style={{ padding: '1rem' }}>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {data.map(r => (
              <tr key={r.id}>
                <td style={{ padding: '1rem', fontWeight: 'bold' }}>OTX-{r.id}</td>
                <td style={{ padding: '1rem' }}>{r.loan_type.toUpperCase()}</td>
                <td style={{ padding: '1rem' }}>{r.customer_name} (ID: {r.customer_id})</td>
                <td style={{ padding: '1rem' }}>
                    <span className={`badge ${r.type === 'disbursement' ? 'badge-active' : 'badge-closed'}`}>{r.type.toUpperCase()}</span>
                </td>
                <td style={{ padding: '1rem' }}>₹{r.amount}</td>
                <td style={{ padding: '1rem' }}>{new Date(r.date).toLocaleString()}</td>
              </tr>
            ))}
            {data.length === 0 && <tr><td colSpan="6" style={{ padding: '1rem', textAlign: 'center' }}>No OL Transactions Synced in Node.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
