import React from 'react';

const Loader = ({ global = false, size = 40 }) => {
  const spinnerStyle = {
    width: \`\${size}px\`,
    height: \`\${size}px\`,
    border: '4px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '50%',
    borderTopColor: 'var(--primary)',
    animation: 'spin 1s ease-in-out infinite',
  };

  const containerStyle = global ? {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  } : {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  };

  return (
    <div style={containerStyle}>
      <div style={spinnerStyle} className="loader-spinner"></div>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Loader;
