import React, { useState, useEffect } from 'react';
import api from '../api';

export default function JLReferralPage() {
  const [referrals, setReferrals] = useState([]);
  const [form, setForm] = useState({ referrer_id: '', referee_id: '', loan_id: '', commission_amount: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => { fetchReferrals(); }, []);

  const fetchReferrals = async () => {
    try {
      const res = await api.get('/jl-referrals');
      setReferrals(res.data.data);
    } catch (err) { console.error(err); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true); setMsg({ type: '', text: '' });
    try {
      await api.post('/jl-referrals', form);
      setMsg({ type: 'success', text: 'Referral Link Created!' });
      setForm({ referrer_id: '', referee_id: '', loan_id: '', commission_amount: '' });
      fetchReferrals();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error creating referral' });
    } finally { setLoading(false); }
  };

  const updateStatus = async (id, status) => {
    try {
        await api.put(`/jl-referrals/${id}/status`, { status });
        fetchReferrals();
    } catch(err) {
        alert('Error updating status');
    }
  }

  return (
    <div style={{ padding: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '1.5rem' }}>
        Jewel Loan Referrals
      </h1>
      
      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Create Referral Link</h2>
        <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr) auto', gap: '1rem', alignItems: 'end' }}>
          <div>
            <label className="form-label">Referrer (Cust ID)</label>
            <input required type="number" className="form-input" value={form.referrer_id} onChange={e => setForm({...form, referrer_id: e.target.value})} />
          </div>
          <div>
            <label className="form-label">Referee (Cust ID)</label>
            <input required type="number" className="form-input" value={form.referee_id} onChange={e => setForm({...form, referee_id: e.target.value})} />
          </div>
          <div>
            <label className="form-label">Loan ID linked</label>
            <input required type="number" className="form-input" value={form.loan_id} onChange={e => setForm({...form, loan_id: e.target.value})} />
          </div>
          <div>
            <label className="form-label">Commission (₹)</label>
            <input required type="number" step="0.01" className="form-input" value={form.commission_amount} onChange={e => setForm({...form, commission_amount: e.target.value})} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '0.75rem 1.5rem' }}>Add</button>
        </form>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table className="table">
          <thead>
            <tr style={{ background: 'var(--primary-dark)', color: '#fff' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <th style={{ padding: '1rem' }}>Referrer</th>
              <th style={{ padding: '1rem' }}>Referee</th>
              <th style={{ padding: '1rem' }}>Loan linked</th>
              <th style={{ padding: '1rem' }}>Commission</th>
              <th style={{ padding: '1rem' }}>Status</th>
              <th style={{ padding: '1rem' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {referrals.map(r => (
              <tr key={r.id}>
                <td style={{ padding: '1rem', fontWeight: 'bold' }}>REF-{r.id}</td>
                <td style={{ padding: '1rem' }}>{r.referrer_name}</td>
                <td style={{ padding: '1rem' }}>{r.referee_name}</td>
                <td style={{ padding: '1rem' }}>JL-{r.loan_id} (₹{r.loan_amount})</td>
                <td style={{ padding: '1rem' }}>₹{r.commission_amount}</td>
                <td style={{ padding: '1rem' }}>
                  <span className={`badge ${r.status === 'paid' ? 'badge-active' : 'badge-closed'}`}>{r.status.toUpperCase()}</span>
                </td>
                <td style={{ padding: '1rem' }}>
                  {r.status === 'pending' && <button onClick={() => updateStatus(r.id, 'paid')} className="btn btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}>Mark Paid</button>}
                </td>
              </tr>
            ))}
            {referrals.length === 0 && <tr><td colSpan="7" style={{ padding: '1rem', textAlign: 'center' }}>No Referrals.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
