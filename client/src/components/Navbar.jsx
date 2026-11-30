import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/customer', label: 'Customer Portal' },
  { to: '/employee', label: 'Employee Dashboard' },
];

export default function Navbar() {
  const { pathname } = useLocation();

  return (
    <header className="app-nav">
      <Link to="/" className="app-logo">
        <span className="app-logo-mark">D</span>
        <span>DocCheck AI</span>
      </Link>
      <nav aria-label="Primary navigation" style={{ display: 'flex', gap: 4 }}>
        {NAV_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`app-nav-link${isActive ? ' active' : ''}`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
