import React, { useEffect, useState } from 'react';
import api from '../api';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';

export default function LoanDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loan, setLoan] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchLoan = () => {
    api.get(`/loans/${id}`)
      .then(res => setLoan(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchLoan(); }, [id]);

  const getMonthsElapsed = () => {
    if (!loan) return 0;
    const start = new Date(loan.created_at);
    const end = loan.closed_at ? new Date(loan.closed_at) : new Date();
    const months = ((end - start) / (1000 * 60 * 60 * 24 * 30));
    return Math.max(1, Math.ceil(months));
  };

  const getTotalInterest = () => {
    if (!loan) return 0;
    return (loan.loan_amount * loan.interest_rate / 100) * getMonthsElapsed();
  };

  const getTotalPaid = () => {
    if (!loan?.emi_receipts) return 0;
    return loan.emi_receipts.reduce((acc, r) => acc + parseFloat(r.amount_paid), 0);
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-light)' }}>Loading loan details...</div>;
  if (!loan) return <div className="alert alert-error">Loan not found.</div>;

  const totalInterest = getTotalInterest();
  const totalPaid = getTotalPaid();
  const payable = parseFloat(loan.loan_amount) + totalInterest - totalPaid;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn btn-outline" onClick={() => navigate('/loans')} style={{ padding: '0.4rem 0.75rem' }}>
            <ArrowLeft size={16} />
          </button>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Loan #{loan.id}</h1>
          <span className={`badge badge-${loan.status}`}>{loan.status}</span>
        </div>
        <button className="btn btn-outline" onClick={() => window.print()}>
          <Printer size={16} /> Print
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1rem', fontWeight: 600, color: 'var(--primary-dark)' }}>Customer Information</h3>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
            {loan.photo_url ? (
              <img src={loan.photo_url} alt={loan.name} style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover' }} />
            ) : (
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem' }}>👤</div>
            )}
            <div>
              <p style={{ fontWeight: 600, fontSize: '1.1rem' }}>{loan.name}</p>
              <p style={{ color: 'var(--text-light)', marginTop: '0.25rem' }}>{loan.phone}</p>
              <p style={{ color: 'var(--text-light)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{loan.address}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '1rem', fontWeight: 600, color: 'var(--primary-dark)' }}>Loan Summary</h3>
          {[
            ['Jewel Weight', `${loan.jewel_weight} g`],
            ['Net Weight', `${loan.net_weight} g`],
            ['Gold Rate', `₹${loan.gold_rate_per_gram}/g`],
            ['Principal', `₹${Number(loan.loan_amount).toLocaleString('en-IN')}`],
            ['Interest Rate', `${loan.interest_rate}% / month`],
            ['Months Elapsed', getMonthsElapsed()],
            ['Total Interest', `₹${totalInterest.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`],
          ].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>{k}</span>
              <span style={{ fontWeight: 500 }}>{v}</span>
            </div>
          ))}
          <div style={{ marginTop: '0.75rem', display: 'flex', justifyContent: 'space-between', background: '#f0fdf4', padding: '0.75rem', borderRadius: '0.375rem' }}>
            <span style={{ fontWeight: 600, color: 'var(--primary-dark)' }}>Balance Payable</span>
            <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--primary)' }}>
              ₹{Math.max(0, payable).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '1rem', fontWeight: 600, color: 'var(--primary-dark)' }}>EMI Payment History</h3>
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Receipt ID</th>
              <th>Amount Paid</th>
              <th>Payment Date</th>
            </tr>
          </thead>
          <tbody>
            {(!loan.emi_receipts || loan.emi_receipts.length === 0) ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-light)', padding: '1.5rem' }}>No EMI payments recorded.</td></tr>
            ) : loan.emi_receipts.map((r, i) => (
              <tr key={r.id}>
                <td>{i + 1}</td>
                <td>#{r.id}</td>
                <td style={{ fontWeight: 600, color: 'var(--primary)' }}>₹{Number(r.amount_paid).toLocaleString('en-IN')}</td>
                <td>{new Date(r.payment_date).toLocaleString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {loan.emi_receipts?.length > 0 && (
          <div style={{ textAlign: 'right', marginTop: '0.75rem', fontWeight: 600 }}>
            Total Paid: ₹{totalPaid.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </div>
        )}
      </div>
    </div>
  );
}
