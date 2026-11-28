import React from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong>Foundlium</strong> — Helping people recover lost belongings easily and safely.
        </div>
        <div style={{ display: 'flex', gap: '16px' }}>
          <Link to="/explore">Explore Items</Link>
          <Link to="/report">Report Item</Link>
          <Link to="/community">Community</Link>
          <Link to="/how-it-works">How It Works</Link>
        </div>
      </div>
    </footer>
  );
}
