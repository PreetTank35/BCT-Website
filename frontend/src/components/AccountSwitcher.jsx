import { useState, useEffect } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { formatAddress } from '../utils/contract';
import { ethers } from 'ethers';

function AccountSwitcher() {
  const { account, switchAccount, useAutoSign, isAdmin } = useWeb3();
  const [accounts, setAccounts] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!useAutoSign) return;

    const loadAccounts = async () => {
      try {
        const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
        const signers = await provider.listAccounts();
        const accs = signers.slice(0, 10).map((s, i) => ({
          address: s.address,
          index: i,
          label: i === 0 ? 'Admin' : `Voter ${i}`,
        }));
        setAccounts(accs);
      } catch {
        // silently fail
      }
    };

    loadAccounts();
  }, [useAutoSign]);

  useEffect(() => {
    if (account && accounts.length > 0) {
      const idx = accounts.findIndex(
        (a) => a.address.toLowerCase() === account.toLowerCase()
      );
      if (idx >= 0) setCurrentIndex(idx);
    }
  }, [account, accounts]);

  if (!useAutoSign || accounts.length === 0) return null;

  return (
    <div className="account-switcher">
      <button
        className="account-switcher-btn glass-card"
        onClick={() => setIsOpen(!isOpen)}
        id="account-switcher-btn"
      >
        <span className={`account-dot ${isAdmin ? 'admin' : ''}`}></span>
        <span className="account-label">
          {accounts[currentIndex]?.label || 'Account'}
        </span>
        <span className="account-addr">{formatAddress(account)}</span>
        <span className="account-chevron">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="account-dropdown glass-card animate-fade-in-up" id="account-dropdown">
          <div className="account-dropdown-header">
            <span>🔑 Switch Hardhat Account</span>
            <span className="badge badge-blockchain" style={{ fontSize: '0.65rem' }}>
              Auto-Sign Mode
            </span>
          </div>
          {accounts.map((acc) => (
            <button
              key={acc.index}
              className={`account-option ${acc.address.toLowerCase() === account?.toLowerCase() ? 'active' : ''}`}
              onClick={() => {
                switchAccount(acc.index);
                setIsOpen(false);
              }}
              id={`account-option-${acc.index}`}
            >
              <span className={`account-dot ${acc.index === 0 ? 'admin' : ''}`}></span>
              <div className="account-option-info">
                <span className="account-option-label">{acc.label}</span>
                <span className="account-option-addr">{formatAddress(acc.address)}</span>
              </div>
              {acc.index === 0 && <span className="badge badge-verified" style={{ fontSize: '0.6rem' }}>Admin</span>}
              {acc.address.toLowerCase() === account?.toLowerCase() && (
                <span style={{ color: 'var(--accent-emerald)' }}>✓</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default AccountSwitcher;
