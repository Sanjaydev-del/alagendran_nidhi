import React, { useState, useEffect } from 'react';
import api from '../api';

export default function ShareAccountsPage() {
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({ customer_id: '', share_amount: '' });
  const [txForm, setTxForm] = useState({ account_id: '', type: 'deposit', amount: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => { fetchAccounts(); }, []);

  const fetchAccounts = async () => {
    try {
      const res = await api.get('/shares');
      setAccounts(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true); setMsg({ type: '', text: '' });
    try {
      await api.post('/shares', form);
      setMsg({ type: 'success', text: 'Account created' });
      setForm({ customer_id: '', share_amount: '' });
      fetchAccounts();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error' });
    } finally { setLoading(false); }
  };

  const handleTx = async (e) => {
    e.preventDefault();
    setLoading(true); setMsg({ type: '', text: '' });
    try {
      await api.post(`/shares/${txForm.account_id}/transactions`, { type: txForm.type, amount: txForm.amount });
      setMsg({ type: 'success', text: 'Transaction mapped' });
      setTxForm({ ...txForm, amount: '' });
      fetchAccounts();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error' });
    } finally { setLoading(false); }
  };

  return (
    <div style={{ padding: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '1.5rem' }}>
        Share Accounts
      </h1>
      
      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Open Share Account</h2>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="form-label">Customer ID</label>
              <input required type="number" className="form-input" value={form.customer_id} onChange={e => setForm({...form, customer_id: e.target.value})} />
            </div>
            <div>
              <label className="form-label">Initial Share Amount (₹)</label>
              <input required type="number" className="form-input" value={form.share_amount} onChange={e => setForm({...form, share_amount: e.target.value})} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>Create Account</button>
          </form>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Transaction (Deposit / Withdraw)</h2>
          <form onSubmit={handleTx} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="form-label">Account ID</label>
              <input required type="number" className="form-input" value={txForm.account_id} onChange={e => setTxForm({...txForm, account_id: e.target.value})} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">Type</label>
                <select className="form-input" value={txForm.type} onChange={e => setTxForm({...txForm, type: e.target.value})}>
                  <option value="deposit">Deposit</option>
                  <option value="withdrawal">Withdrawal</option>
                </select>
              </div>
              <div>
                <label className="form-label">Amount (₹)</label>
                <input required type="number" className="form-input" value={txForm.amount} onChange={e => setTxForm({...txForm, amount: e.target.value})} />
              </div>
            </div>
            <button type="submit" className="btn btn-secondary" disabled={loading}>Process</button>
          </form>
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table className="table">
          <thead>
            <tr style={{ background: 'var(--primary-dark)', color: '#fff' }}>
              <th style={{ padding: '1rem' }}>ID</th>
              <th style={{ padding: '1rem' }}>Customer</th>
              <th style={{ padding: '1rem' }}>Share Balance</th>
              <th style={{ padding: '1rem' }}>Branch</th>
              <th style={{ padding: '1rem' }}>Opened</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map(a => (
              <tr key={a.id}>
                <td style={{ padding: '1rem' }}>SA-{a.id}</td>
                <td style={{ padding: '1rem' }}>{a.customer_name} (ID: {a.customer_id})</td>
                <td style={{ padding: '1rem', fontWeight: 'bold' }}>₹{a.share_amount}</td>
                <td style={{ padding: '1rem' }}>{a.branch_id}</td>
                <td style={{ padding: '1rem' }}>{new Date(a.opened_date).toLocaleDateString()}</td>
              </tr>
            ))}
            {accounts.length === 0 && <tr><td colSpan="5" style={{ padding: '1rem', textAlign: 'center' }}>No Share Accounts Found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
