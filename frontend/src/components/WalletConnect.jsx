import { useWeb3 } from '../context/Web3Context';
import { formatAddress } from '../utils/contract';

function WalletConnect() {
  const {
    account,
    isConnected,
    isConnecting,
    isCorrectNetwork,
    isMetaMaskInstalled,
    isAdmin,
    useAutoSign,
    connectWallet,
    switchNetwork,
    disconnectWallet,
    networkConfig,
  } = useWeb3();

  if (!isConnected) {
    return (
      <button
        className="wallet-btn wallet-btn-connect"
        onClick={connectWallet}
        disabled={isConnecting}
        id="connect-wallet-btn"
      >
        {isConnecting ? (
          <>⏳ Connecting...</>
        ) : useAutoSign ? (
          <>🔑 Connect Auto-Sign</>
        ) : isMetaMaskInstalled ? (
          <>🦊 Connect Wallet</>
        ) : (
          <>🦊 Install MetaMask</>
        )}
      </button>
    );
  }

  if (!isCorrectNetwork && !useAutoSign) {
    return (
      <button
        className="wallet-btn wallet-btn-connect"
        onClick={switchNetwork}
        id="switch-network-btn"
        style={{ background: 'linear-gradient(135deg, #f59e0b, #f43f5e)' }}
      >
        ⚠️ Switch to {networkConfig.name}
      </button>
    );
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <div className="wallet-btn wallet-btn-connected" style={{ cursor: 'default' }}>
        <span className="wallet-dot"></span>
        <span className="wallet-address">{formatAddress(account)}</span>
        {isAdmin && (
          <span className="wallet-admin-badge">👑 Admin</span>
        )}
      </div>
      <button 
        onClick={disconnectWallet}
        className="btn btn-secondary btn-sm"
        style={{ padding: '8px 16px', fontSize: '0.85rem' }}
      >
        Logout
      </button>
    </div>
  );
}

export default WalletConnect;
