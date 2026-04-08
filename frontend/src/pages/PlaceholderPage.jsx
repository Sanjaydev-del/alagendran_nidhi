import React from 'react';
import { Hammer } from 'lucide-react';

const PlaceholderPage = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '3rem', textAlign: 'center', color: 'var(--text-light)' }}>
      <Hammer size={48} color="var(--primary)" style={{ marginBottom: '1rem', opacity: 0.6 }} />
      <h2 style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--primary-dark)', marginBottom: '0.5rem' }}>Coming Soon</h2>
      <p style={{ maxWidth: '400px', lineHeight: 1.5 }}>
        This module is currently under active development. Check back later for updates!
      </p>
    </div>
  );
};

export default PlaceholderPage;
