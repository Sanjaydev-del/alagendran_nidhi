import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const Breadcrumbs = () => {
    const location = useLocation();
    const paths = location.pathname.split('/').filter(x => x);

    if (paths.length === 0 || paths[0] === 'dashboard') {
        return null;
    }

    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: '#6b7280', fontSize: '0.85rem' }}>
            <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', color: '#6b7280', textDecoration: 'none' }}>
                <Home size={14} />
            </Link>
            
            {paths.map((path, index) => {
                const isLast = index === paths.length - 1;
                const to = \`/\${paths.slice(0, index + 1).join('/')}\`;
                // Format path to readable string
                const formattedPath = path.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

                return (
                    <React.Fragment key={to}>
                        <ChevronRight size={14} />
                        {isLast ? (
                            <span style={{ fontWeight: 600, color: 'var(--primary-dark)' }}>{formattedPath}</span>
                        ) : (
                            <Link to={to} style={{ color: '#6b7280', textDecoration: 'none' }}>
                                {formattedPath}
                            </Link>
                        )}
                    </React.Fragment>
                );
            })}
        </div>
    );
};

export default Breadcrumbs;
