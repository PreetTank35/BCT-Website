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
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button 
        className="wallet-btn wallet-btn-connected" 
        id="wallet-info-btn"
      >
        <span className="wallet-dot"></span>
        <span className="wallet-address">{formatAddress(account)}</span>
        {useAutoSign && (
          <span className="wallet-auto-badge">⚡ Auto</span>
        )}
        {isAdmin && (
          <span className="wallet-admin-badge">👑</span>
        )}
      </button>
    </div>
  );
}

export default WalletConnect;
