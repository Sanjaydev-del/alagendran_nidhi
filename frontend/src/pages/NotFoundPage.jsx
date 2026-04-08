import React from 'react';
import { Home, Compass } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '3rem', textAlign: 'center', color: 'var(--text-light)' }}>
      <Compass size={64} style={{ marginBottom: '1.5rem', color: 'var(--primary)', opacity: 0.8 }} />
      <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '0.5rem' }}>404 Not Found</h1>
      <p style={{ maxWidth: '400px', lineHeight: 1.5, marginBottom: '2rem' }}>
        We are unable to map coordinates to that specific location! The screen you were attempting to securely render cannot be evaluated successfully.
      </p>
      <button onClick={() => navigate('/dashboard')} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Home size={18} /> Return to Home Base
      </button>
    </div>
  );
};

export default NotFoundPage;
