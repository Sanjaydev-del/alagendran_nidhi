import React, { useState, useEffect } from 'react';
import api from '../api';

export default function VouchersPage() {
  const [vouchers, setVouchers] = useState([]);
  const [form, setForm] = useState({ type: 'credit', amount: '', narration: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => { fetchVouchers(); }, []);

  const fetchVouchers = async () => {
    try {
      const res = await api.get('/vouchers');
      setVouchers(res.data.data);
    } catch (err) { console.error(err); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true); setMsg({ type: '', text: '' });
    try {
      const res = await api.post('/vouchers', form);
      setMsg({ type: 'success', text: `Voucher Generated: ${res.data.voucher_no}` });
      setForm({ type: 'credit', amount: '', narration: '' });
      fetchVouchers();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error' });
    } finally { setLoading(false); }
  };

  return (
    <div style={{ padding: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '1.5rem' }}>
        Financial Vouchers
      </h1>
      
      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <div className="card" style={{ marginBottom: '2rem', maxWidth: '600px' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Issue New Voucher</h2>
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label className="form-label">Flow Type</label>
              <select className="form-input" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                <option value="credit">Credit (+)</option>
                <option value="debit">Debit (-)</option>
              </select>
            </div>
            <div>
              <label className="form-label">Amount (₹)</label>
              <input required type="number" className="form-input" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
            </div>
          </div>
          <div>
            <label className="form-label">Narration / Documentation String</label>
            <textarea required className="form-input" rows="3" value={form.narration} onChange={e => setForm({...form, narration: e.target.value})} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>Generate Voucher Stamp</button>
        </form>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table className="table">
          <thead>
            <tr style={{ background: 'calc(var(--primary-dark) * 0.8)', color: '#fff' }}>
              <th style={{ padding: '1rem' }}>Voucher No</th>
              <th style={{ padding: '1rem' }}>Flow Type</th>
              <th style={{ padding: '1rem' }}>Amount</th>
              <th style={{ padding: '1rem' }}>Narration</th>
              <th style={{ padding: '1rem' }}>Date Issued</th>
              <th style={{ padding: '1rem' }}>Admin / Tiller ID</th>
            </tr>
          </thead>
          <tbody>
            {vouchers.map(v => (
              <tr key={v.id}>
                <td style={{ padding: '1rem', fontWeight: 'bold' }}>{v.voucher_no}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ color: v.type === 'credit' ? 'green' : 'red', fontWeight: 'bold' }}>{v.type.toUpperCase()}</span>
                </td>
                <td style={{ padding: '1rem', fontWeight: 600 }}>₹{v.amount}</td>
                <td style={{ padding: '1rem' }}>{v.narration}</td>
                <td style={{ padding: '1rem' }}>{new Date(v.date).toLocaleString()}</td>
                <td style={{ padding: '1rem' }}>{v.creator_name} ({v.branch_id || 'HQ'})</td>
              </tr>
            ))}
            {vouchers.length === 0 && <tr><td colSpan="6" style={{ padding: '1rem', textAlign: 'center' }}>No vouchers generated.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
