import { NavLink, Link } from 'react-router-dom';
import { useState } from 'react';
import WalletConnect from './WalletConnect';
import { useWeb3 } from '../context/Web3Context';

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAdmin } = useWeb3();

  return (
    <nav className="navbar" id="main-navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="navbar-brand-icon">⛓️</span>
          <span className="navbar-brand-text">
            BlockVote
            <span className="brand-sub">Decentralized Voting</span>
          </span>
        </Link>

        <button
          className="nav-toggle"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation"
        >
          {mobileOpen ? '✕' : '☰'}
        </button>

        <ul className={`navbar-links ${mobileOpen ? 'open' : ''}`}>
          <li>
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setMobileOpen(false)} end>
              🏠 Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/vote" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
              🗳️ Vote
            </NavLink>
          </li>
          <li>
            <NavLink to="/results" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
              📊 Results
            </NavLink>
          </li>
          <li>
            <NavLink to="/activity" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
              ⛓️ Activity
            </NavLink>
          </li>
          {isAdmin && (
            <li>
              <NavLink to="/admin" className={({ isActive }) => `nav-link nav-link-admin ${isActive ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
                ⚙️ Admin
              </NavLink>
            </li>
          )}
        </ul>

        <WalletConnect />
      </div>
    </nav>
  );
}

export default Navbar;
