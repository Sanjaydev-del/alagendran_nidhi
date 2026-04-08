import React, { useState } from 'react';
import { Calculator } from 'lucide-react';

export default function CalculatorPage() {
  const [form, setForm] = useState({
    jewel_weight: '',
    purity: '92',
    gold_rate: '',
    ltv: '75',
    interest_rate: '1.5',
    months: '12',
  });
  const [result, setResult] = useState(null);

  const calculate = (e) => {
    e.preventDefault();
    const weight = parseFloat(form.jewel_weight) || 0;
    const purity = parseFloat(form.purity) / 100;
    const rate = parseFloat(form.gold_rate) || 0;
    const ltv = parseFloat(form.ltv) / 100;
    const monthlyInterest = parseFloat(form.interest_rate) / 100;
    const months = parseInt(form.months) || 1;

    const netWeight = weight * purity;
    const jewelValue = netWeight * rate;
    const loanAmount = jewelValue * ltv;
    const totalInterest = loanAmount * monthlyInterest * months;
    const totalPayable = loanAmount + totalInterest;
    const monthlyEMI = totalPayable / months;

    setResult({ netWeight, jewelValue, loanAmount, totalInterest, totalPayable, monthlyEMI, months });
  };

  const reset = () => {
    setForm({ jewel_weight: '', purity: '92', gold_rate: '', ltv: '75', interest_rate: '1.5', months: '12' });
    setResult(null);
  };

  return (
    <div>
      <div className="page-header">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>JL Calculator</h1>
        <p style={{ color: 'var(--text-light)', fontSize: '0.875rem' }}>Calculate loan eligibility and repayment</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <h2 style={{ marginBottom: '1.25rem', fontSize: '1.1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calculator size={20} color="var(--primary)" /> Input Parameters
          </h2>
          <form onSubmit={calculate}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Jewel Weight (grams)</label>
                <input className="form-input" type="number" step="0.01" min="0"
                  value={form.jewel_weight} onChange={e => setForm({ ...form, jewel_weight: e.target.value })}
                  placeholder="e.g. 20" required />
              </div>
              <div className="form-group">
                <label className="form-label">Purity (%)</label>
                <select className="form-input" value={form.purity} onChange={e => setForm({ ...form, purity: e.target.value })}>
                  <option value="99.9">99.9% (24K)</option>
                  <option value="91.6">91.6% (22K)</option>
                  <option value="92">92% (22K approx)</option>
                  <option value="75">75% (18K)</option>
                  <option value="58.3">58.3% (14K)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Gold Rate per Gram (₹)</label>
                <input className="form-input" type="number" step="0.01" min="0"
                  value={form.gold_rate} onChange={e => setForm({ ...form, gold_rate: e.target.value })}
                  placeholder="e.g. 6500" required />
              </div>
              <div className="form-group">
                <label className="form-label">LTV Ratio (%)</label>
                <select className="form-input" value={form.ltv} onChange={e => setForm({ ...form, ltv: e.target.value })}>
                  <option value="65">65%</option>
                  <option value="70">70%</option>
                  <option value="75">75% (Standard)</option>
                  <option value="80">80%</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Monthly Interest Rate (%)</label>
                <input className="form-input" type="number" step="0.01" min="0"
                  value={form.interest_rate} onChange={e => setForm({ ...form, interest_rate: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Loan Tenure (months)</label>
                <input className="form-input" type="number" min="1" max="120"
                  value={form.months} onChange={e => setForm({ ...form, months: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button className="btn btn-primary" type="submit" style={{ flex: 1, padding: '0.75rem' }}>
                Calculate
              </button>
              <button className="btn btn-outline" type="button" onClick={reset}>Reset</button>
            </div>
          </form>
        </div>

        <div>
          {result ? (
            <div className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
              <h2 style={{ marginBottom: '1.25rem', fontSize: '1.1rem', fontWeight: 600, color: 'var(--primary-dark)' }}>
                Calculation Results
              </h2>
              {[
                { label: 'Net Weight (after purity)', value: `${result.netWeight.toFixed(3)} g`, highlight: false },
                { label: 'Total Jewel Value', value: `₹${result.jewelValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`, highlight: false },
                { label: 'Eligible Loan Amount', value: `₹${result.loanAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`, highlight: true },
                { label: `Total Interest (${result.months} months)`, value: `₹${result.totalInterest.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`, highlight: false },
                { label: 'Total Payable', value: `₹${result.totalPayable.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`, highlight: false },
                { label: 'Monthly EMI (approx)', value: `₹${result.monthlyEMI.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`, highlight: true },
              ].map(item => (
                <div key={item.label} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '0.65rem', marginBottom: '0.5rem', borderRadius: '0.375rem',
                  background: item.highlight ? 'var(--secondary)' : 'transparent',
                  border: item.highlight ? '1px solid #bbf7d0' : '1px solid var(--border)'
                }}>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>{item.label}</span>
                  <span style={{ fontWeight: item.highlight ? 700 : 600, color: item.highlight ? 'var(--primary)' : 'var(--text-dark)', fontSize: item.highlight ? '1.1rem' : '1rem' }}>
                    {item.value}
                  </span>
                </div>
              ))}
              <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#fefce8', border: '1px solid #fde68a', borderRadius: '0.375rem', fontSize: '0.8rem', color: '#92400e' }}>
                💡 Values are indicative. Actual loan amount subject to verification and bank policy.
              </div>
            </div>
          ) : (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 300, color: 'var(--text-light)', textAlign: 'center' }}>
              <Calculator size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
              <p style={{ fontSize: '1rem' }}>Enter values and click <strong>Calculate</strong></p>
              <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>Results will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
