import React, { useEffect, useState, useRef } from 'react';
import api from '../api';
import { Printer } from 'lucide-react';

export default function EMIReceiptPage() {
  const [loans, setLoans] = useState([]);
  const [form, setForm] = useState({ loan_id: '', amount_paid: '' });
  const [receipt, setReceipt] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [errors, setErrors] = useState({});
  const receiptRef = useRef();

  useEffect(() => {
    api.get('/loans')
      .then(res => setLoans(res.data.filter(l => l.status === 'active')));
  }, []);

  const validate = () => {
    const errs = {};
    if (!form.loan_id) errs.loan_id = 'Select a loan';
    if (!form.amount_paid || parseFloat(form.amount_paid) <= 0) errs.amount_paid = 'Enter valid amount';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const res = await api.post('/loans/emi', form);
      const loan = loans.find(l => l.id == form.loan_id);
      setReceipt({
        receiptId: res.data.id,
        loan,
        amount: parseFloat(form.amount_paid),
        date: new Date().toLocaleString('en-IN'),
      });
      setMsg({ type: 'success', text: 'EMI recorded successfully!' });
      setForm({ loan_id: '', amount_paid: '' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to record EMI' });
    }
  };

  const handlePrint = () => {
    const content = receiptRef.current.innerHTML;
    const printWin = window.open('', '', 'height=600,width=800');
    printWin.document.write(`<html><head><title>EMI Receipt</title>
    <style>body{font-family:sans-serif;padding:2rem} .row{display:flex;justify-content:space-between;padding:0.5rem 0;border-bottom:1px solid #eee}
    h2{color:#047857} .total{font-size:1.2rem;font-weight:bold;color:#047857}</style></head><body>${content}</body></html>`);
    printWin.print();
    printWin.close();
  };

  return (
    <div>
      <div className="page-header">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>EMI Receipt</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <h2 style={{ marginBottom: '1.25rem', fontSize: '1.1rem', fontWeight: 600 }}>Record EMI Payment</h2>
          {msg.text && <div className={`alert alert-${msg.type === 'success' ? 'success' : 'error'}`}>{msg.text}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Active Loan *</label>
              <select className="form-input" value={form.loan_id}
                onChange={e => setForm({ ...form, loan_id: e.target.value })}>
                <option value="">-- Select Active Loan --</option>
                {loans.map(l => (
                  <option key={l.id} value={l.id}>
                    #{l.id} - {l.customer_name} (₹{Number(l.loan_amount).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
              {errors.loan_id && <span style={{ color: 'var(--danger)', fontSize: '0.8rem' }}>{errors.loan_id}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Amount Paid (₹) *</label>
              <input className="form-input" type="number" min="1" step="0.01"
                value={form.amount_paid} onChange={e => setForm({ ...form, amount_paid: e.target.value })}
                placeholder="Enter EMI amount" />
              {errors.amount_paid && <span style={{ color: 'var(--danger)', fontSize: '0.8rem' }}>{errors.amount_paid}</span>}
            </div>
            <button className="btn btn-primary" type="submit" style={{ width: '100%', padding: '0.75rem' }}>
              Record & Generate Receipt
            </button>
          </form>
        </div>

        {receipt && (
          <div className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--primary-dark)' }}>EMI Receipt</h2>
              <button className="btn btn-outline" onClick={handlePrint} style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}>
                <Printer size={14} /> Print
              </button>
            </div>
            <div ref={receiptRef}>
              <h2 style={{ color: '#047857', textAlign: 'center', marginBottom: '1rem' }}>Alagandra Gold - EMI Receipt</h2>
              {[
                ['Receipt No.', `#${receipt.receiptId}`],
                ['Date & Time', receipt.date],
                ['Loan ID', `#${receipt.loan.id}`],
                ['Customer', receipt.loan.customer_name],
                ['Phone', receipt.loan.customer_phone],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid #eee' }}>
                  <span style={{ color: 'var(--text-light)' }}>{k}</span>
                  <span style={{ fontWeight: 500 }}>{v}</span>
                </div>
              ))}
              <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#f0fdf4', borderRadius: '0.375rem', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 600 }}>Amount Paid</span>
                <span style={{ fontWeight: 700, fontSize: '1.25rem', color: '#047857' }}>₹{receipt.amount.toLocaleString('en-IN')}</span>
              </div>
              <p style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-light)', textAlign: 'center' }}>
                Thank you for your payment. This is a computer-generated receipt.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
