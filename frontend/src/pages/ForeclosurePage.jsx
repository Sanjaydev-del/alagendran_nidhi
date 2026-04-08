import React, { useEffect, useState } from 'react';
import api from '../api';
import { XCircle } from 'lucide-react';

export default function ForeclosurePage() {
  const [loans, setLoans] = useState([]);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/loans')
      .then(res => setLoans(res.data.filter(l => l.status === 'active')));
  }, []);

  const handleSelect = async (loanId) => {
    if (!loanId) { setSelectedLoan(null); return; }
    const res = await api.get(`/loans/${loanId}`);
    setSelectedLoan(res.data);
  };

  const calculatePayable = () => {
    if (!selectedLoan) return { months: 0, interest: 0, totalPaid: 0, balance: 0 };
    const start = new Date(selectedLoan.created_at);
    const now = new Date();
    const months = Math.max(1, Math.ceil((now - start) / (1000 * 60 * 60 * 24 * 30)));
    const interest = (selectedLoan.loan_amount * selectedLoan.interest_rate / 100) * months;
    const totalPaid = (selectedLoan.emi_receipts || []).reduce((acc, r) => acc + parseFloat(r.amount_paid), 0);
    const balance = parseFloat(selectedLoan.loan_amount) + interest - totalPaid;
    return { months, interest, totalPaid, balance: Math.max(0, balance) };
  };

  const handleClose = async () => {
    if (!selectedLoan) return;
    const { balance } = calculatePayable();
    if (!window.confirm(`Close Loan #${selectedLoan.id}? Payable amount: ₹${balance.toLocaleString('en-IN', { maximumFractionDigits: 2 })}. This action cannot be undone.`)) return;
    setLoading(true);
    try {
      await api.post('/loans/close', { loan_id: selectedLoan.id });
      setMsg({ type: 'success', text: `Loan #${selectedLoan.id} closed successfully!` });
      setSelectedLoan(null);
      const res = await api.get('/loans');
      setLoans(res.data.filter(l => l.status === 'active'));
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to close loan' });
    } finally {
      setLoading(false);
    }
  };

  const calc = calculatePayable();

  return (
    <div>
      <div className="page-header">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>JL Foreclosure</h1>
      </div>

      {msg.text && <div className={`alert alert-${msg.type === 'success' ? 'success' : 'error'}`}>{msg.text}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <h2 style={{ marginBottom: '1.25rem', fontSize: '1.1rem', fontWeight: 600 }}>Select Loan to Foreclose</h2>
          <div className="form-group">
            <label className="form-label">Active Loan</label>
            <select className="form-input" onChange={e => handleSelect(e.target.value)} defaultValue="">
              <option value="">-- Select Loan --</option>
              {loans.map(l => (
                <option key={l.id} value={l.id}>
                  #{l.id} – {l.customer_name} | ₹{Number(l.loan_amount).toLocaleString('en-IN')}
                </option>
              ))}
            </select>
          </div>

          {selectedLoan && (
            <div>
              <div style={{ background: '#f0fdf4', borderRadius: '0.5rem', padding: '1rem', marginTop: '1rem' }}>
                <h3 style={{ fontWeight: 600, marginBottom: '0.75rem', color: 'var(--primary-dark)' }}>Loan Details</h3>
                {[
                  ['Customer', selectedLoan.name],
                  ['Phone', selectedLoan.phone],
                  ['Principal Amount', `₹${Number(selectedLoan.loan_amount).toLocaleString('en-IN')}`],
                  ['Interest Rate', `${selectedLoan.interest_rate}% / month`],
                  ['Loan Date', new Date(selectedLoan.created_at).toLocaleDateString('en-IN')],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', borderBottom: '1px solid #bbf7d0' }}>
                    <span style={{ color: 'var(--text-light)', fontSize: '0.875rem' }}>{k}</span>
                    <span style={{ fontWeight: 500 }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {selectedLoan && (
          <div className="card" style={{ borderLeft: '4px solid var(--danger)' }}>
            <h2 style={{ marginBottom: '1.25rem', fontSize: '1.1rem', fontWeight: 600, color: '#b91c1c' }}>Foreclosure Calculation</h2>
            {[
              ['Principal', `₹${Number(selectedLoan.loan_amount).toLocaleString('en-IN')}`],
              ['Months Elapsed', calc.months],
              ['Total Interest', `₹${calc.interest.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`],
              ['EMI Paid', `₹${calc.totalPaid.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-light)' }}>{k}</span>
                <span style={{ fontWeight: 500 }}>{v}</span>
              </div>
            ))}
            <div style={{ marginTop: '1rem', padding: '1rem', background: '#fee2e2', borderRadius: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, color: '#991b1b' }}>Final Payable Amount</span>
              <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#b91c1c' }}>
                ₹{calc.balance.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </span>
            </div>
            <button
              className="btn btn-danger"
              style={{ width: '100%', marginTop: '1.25rem', padding: '0.75rem', fontSize: '1rem' }}
              onClick={handleClose}
              disabled={loading}
            >
              <XCircle size={18} /> {loading ? 'Processing...' : 'Confirm Foreclosure & Close Loan'}
            </button>
            <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-light)', textAlign: 'center' }}>
              ⚠️ This action will permanently close the loan and cannot be undone.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
