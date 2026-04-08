import React, { useState, useEffect } from 'react';
import api from '../api';

export default function DepositLoanPage() {
  const [loans, setLoans] = useState([]);
  const [form, setForm] = useState({ customer_id: '', fd_id: '', loan_amount: '', tenure: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => { fetchLoans(); }, []);

  const fetchLoans = async () => {
    try {
      const res = await api.get('/deposit-loans');
      setLoans(res.data.data);
    } catch (err) { console.error(err); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true); setMsg({ type: '', text: '' });
    try {
      await api.post('/deposit-loans', form);
      setMsg({ type: 'success', text: 'Deposit Loan Approved!' });
      setForm({ customer_id: '', fd_id: '', loan_amount: '', tenure: '' });
      fetchLoans();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error processing loan' });
    } finally { setLoading(false); }
  };

  const renewLoan = async (id) => {
    const new_end_date = window.prompt("Enter new Date (YYYY-MM-DD):");
    const revised_interest = window.prompt("Enter revised interest (%):");
    if(!new_end_date || !revised_interest) return;
    try {
      await api.post(`/deposit-loans/${id}/renew`, { new_end_date, revised_interest });
      alert('Loan Renewed!');
      fetchLoans();
    } catch(e) {
      alert(e.response?.data?.message || 'Error renewing loan');
    }
  }

  return (
    <div style={{ padding: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '1.5rem' }}>
        Deposit Loans / Lien Marked FDs
      </h1>
      
      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Initiate Deposit Loan (80% Restriction)</h2>
        <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr) auto', gap: '1rem', alignItems: 'end' }}>
          <div>
            <label className="form-label">Customer ID</label>
            <input required type="number" className="form-input" value={form.customer_id} onChange={e => setForm({...form, customer_id: e.target.value})} />
          </div>
          <div>
            <label className="form-label">FD Linked ID</label>
            <input required type="number" className="form-input" value={form.fd_id} onChange={e => setForm({...form, fd_id: e.target.value})} />
          </div>
          <div>
            <label className="form-label">Calculated Ask Amount (₹)</label>
            <input required type="number" step="0.01" className="form-input" value={form.loan_amount} onChange={e => setForm({...form, loan_amount: e.target.value})} />
          </div>
          <div>
            <label className="form-label">Agreed Tenure Cycle Tracker (Months)</label>
            <input required type="number" className="form-input" value={form.tenure} onChange={e => setForm({...form, tenure: e.target.value})} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '0.75rem 1.5rem' }}>Compute</button>
        </form>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table className="table">
          <thead>
            <tr style={{ background: 'var(--primary-dark)', color: '#fff' }}>
              <th style={{ padding: '1rem' }}>Loan Key</th>
              <th style={{ padding: '1rem' }}>Customer Profile</th>
              <th style={{ padding: '1rem' }}>FD Principal Blocked</th>
              <th style={{ padding: '1rem' }}>Liquidated Debt Disbursed</th>
              <th style={{ padding: '1rem' }}>Standard EMI Flow</th>
              <th style={{ padding: '1rem' }}>Metrics Time</th>
              <th style={{ padding: '1rem' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {loans.map(r => (
              <tr key={r.id}>
                <td style={{ padding: '1rem', fontWeight: 'bold' }}>DL-{r.id}</td>
                <td style={{ padding: '1rem' }}>{r.customer_name} (ID: {r.customer_id})</td>
                <td style={{ padding: '1rem' }}>₹{r.fd_amount}</td>
                <td style={{ padding: '1rem' }}>₹{r.loan_amount} ({r.tenure}M)</td>
                <td style={{ padding: '1rem' }}>₹{r.emi_amount.toFixed(2)}</td>
                <td style={{ padding: '1rem' }}>{new Date(r.created_at).toLocaleDateString()}</td>
                <td style={{ padding: '1rem' }}>
                  <button onClick={() => renewLoan(r.id)} className="btn btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}>Push Renewal</button>
                </td>
              </tr>
            ))}
            {loans.length === 0 && <tr><td colSpan="7" style={{ padding: '1rem', textAlign: 'center' }}>No Deposit Loans.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
