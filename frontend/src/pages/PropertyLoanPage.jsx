import React, { useState, useEffect } from 'react';
import api from '../api';

export default function PropertyLoanPage() {
  const [loans, setLoans] = useState([]);
  const [form, setForm] = useState({ customer_id: '', address: '', valuation: '', doc_type: '', loan_amount: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => { fetchLoans(); }, []);

  const fetchLoans = async () => {
    try {
      const res = await api.get('/property-loans');
      setLoans(res.data.data);
    } catch (err) { console.error(err); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true); setMsg({ type: '', text: '' });
    try {
      await api.post('/property-loans', form);
      setMsg({ type: 'success', text: 'Property registered & Loan queued!' });
      setForm({ customer_id: '', address: '', valuation: '', doc_type: '', loan_amount: '' });
      fetchLoans();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error processing property loan' });
    } finally { setLoading(false); }
  };

  const updateStatus = async (id, status) => {
    try {
        await api.put(`/property-loans/${id}/status`, { status });
        fetchLoans();
    } catch(err) {
        alert('Error updating status');
    }
  }

  return (
    <div style={{ padding: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '1.5rem' }}>
        Property Mortgage Engine
      </h1>
      
      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Initiate Property Valuation & Loan Steps</h2>
        <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr) auto', gap: '1rem', alignItems: 'end' }}>
          <div>
            <label className="form-label">Customer ID</label>
            <input required type="number" className="form-input" value={form.customer_id} onChange={e => setForm({...form, customer_id: e.target.value})} />
          </div>
          <div>
            <label className="form-label">Appraised Val (₹)</label>
            <input required type="number" step="0.01" className="form-input" value={form.valuation} onChange={e => setForm({...form, valuation: e.target.value})} />
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Property Address / Geocode Data</label>
            <input required type="text" className="form-input" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
          </div>
          <div>
            <label className="form-label">Doc Config Typology</label>
            <input required type="text" className="form-input" value={form.doc_type} onChange={e => setForm({...form, doc_type: e.target.value})} />
          </div>
          <div>
            <label className="form-label">Desired Amount (₹)</label>
            <input required type="number" step="0.01" className="form-input" value={form.loan_amount} onChange={e => setForm({...form, loan_amount: e.target.value})} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '0.75rem 1.5rem', gridColumn: '1 / -1' }}>Commit Valuation Step 1 & 2</button>
        </form>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table className="table">
          <thead>
            <tr style={{ background: 'var(--primary-dark)', color: '#fff' }}>
              <th style={{ padding: '1rem' }}>Engine ID</th>
              <th style={{ padding: '1rem' }}>Customer Profile</th>
              <th style={{ padding: '1rem' }}>Address Array</th>
              <th style={{ padding: '1rem' }}>Yield Data</th>
              <th style={{ padding: '1rem' }}>Debt Status Trace</th>
              <th style={{ padding: '1rem' }}>Approvals Gateway</th>
            </tr>
          </thead>
          <tbody>
            {loans.map(r => (
              <tr key={r.id}>
                <td style={{ padding: '1rem', fontWeight: 'bold' }}>PL-{r.id}</td>
                <td style={{ padding: '1rem' }}>{r.customer_name}</td>
                <td style={{ padding: '1rem', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.address}</td>
                <td style={{ padding: '1rem' }}>
                    Valuation: ₹{r.valuation}<br/>
                    Disburse: ₹{r.loan_amount}
                </td>
                <td style={{ padding: '1rem' }}>
                    <span className={`badge ${r.status === 'approved' ? 'badge-active' : (r.status === 'rejected' ? 'badge-closed' : '')}`}>{r.status.toUpperCase()}</span>
                </td>
                <td style={{ padding: '1rem' }}>
                  {r.status === 'pending' && (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => updateStatus(r.id, 'approved')} className="btn btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Approve</button>
                        <button onClick={() => updateStatus(r.id, 'rejected')} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Reject</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {loans.length === 0 && <tr><td colSpan="6" style={{ padding: '1rem', textAlign: 'center' }}>No Mortgages logged.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
