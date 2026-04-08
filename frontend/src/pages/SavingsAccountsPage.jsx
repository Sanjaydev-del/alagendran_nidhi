import React, { useState, useEffect } from 'react';
import api from '../api';

export default function SavingsAccountsPage() {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({ account_no: '', customer_id: '', initial_deposit: '' });
  const [txForm, setTxForm] = useState({ account_no: '', type: 'deposit', amount: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => { fetchAccounts(); }, []);

  const fetchAccounts = async () => {
    try {
      const res = await api.get('/savings');
      setAccounts(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true); setMsg({ type: '', text: '' });
    try {
      await api.post('/savings', form);
      setMsg({ type: 'success', text: 'Savings account created' });
      setForm({ account_no: '', customer_id: '', initial_deposit: '' });
      fetchAccounts();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error' });
    } finally { setLoading(false); }
  };

  const handleTx = async (e) => {
    e.preventDefault();
    setLoading(true); setMsg({ type: '', text: '' });
    try {
      await api.post(`/savings/${txForm.account_no}/transactions`, { type: txForm.type, amount: txForm.amount });
      setMsg({ type: 'success', text: 'Transaction processed' });
      setTxForm({ ...txForm, amount: '' });
      fetchAccounts();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error' });
    } finally { setLoading(false); }
  };

  return (
    <div style={{ padding: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '1.5rem' }}>
        Savings Ledgers
      </h1>
      
      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Open Form</h2>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="form-label">Account No (Manual Generation)</label>
              <input required type="text" className="form-input" value={form.account_no} onChange={e => setForm({...form, account_no: e.target.value})} placeholder="e.g. SAV-001" />
            </div>
            <div>
              <label className="form-label">Customer ID</label>
              <input required type="number" className="form-input" value={form.customer_id} onChange={e => setForm({...form, customer_id: e.target.value})} />
            </div>
            <div>
              <label className="form-label">Initial Deposit (₹)</label>
              <input type="number" className="form-input" value={form.initial_deposit} onChange={e => setForm({...form, initial_deposit: e.target.value})} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>Open Profile</button>
          </form>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Ledger Operations</h2>
          <form onSubmit={handleTx} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="form-label">Account No</label>
              <input required type="text" className="form-input" value={txForm.account_no} onChange={e => setTxForm({...txForm, account_no: e.target.value})} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">Mode</label>
                <select className="form-input" value={txForm.type} onChange={e => setTxForm({...txForm, type: e.target.value})}>
                  <option value="deposit">Deposit</option>
                  <option value="withdrawal">Withdrawal</option>
                  <option value="interest">Interest Yield</option>
                </select>
              </div>
              <div>
                <label className="form-label">Amount (₹)</label>
                <input required type="number" className="form-input" value={txForm.amount} onChange={e => setTxForm({...txForm, amount: e.target.value})} />
              </div>
            </div>
            <button type="submit" className="btn btn-secondary" disabled={loading}>Commit Frame</button>
          </form>
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <table className="table">
          <thead>
            <tr style={{ background: 'var(--primary-dark)', color: '#fff' }}>
              <th style={{ padding: '1rem' }}>Account No</th>
              <th style={{ padding: '1rem' }}>Customer</th>
              <th style={{ padding: '1rem' }}>Running Balance</th>
              <th style={{ padding: '1rem' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map(a => (
              <tr key={a.account_no}>
                <td style={{ padding: '1rem', fontWeight: 'bold' }}>{a.account_no}</td>
                <td style={{ padding: '1rem' }}>{a.customer_name} (ID: {a.customer_id})</td>
                <td style={{ padding: '1rem', color: 'green', fontWeight: 600 }}>₹{a.balance}</td>
                <td style={{ padding: '1rem' }}>{a.status}</td>
              </tr>
            ))}
            {accounts.length === 0 && <tr><td colSpan="4" style={{ padding: '1rem', textAlign: 'center' }}>No Ledgers Found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
