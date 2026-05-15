import { useWeb3 } from '../context/Web3Context';
import { getNetworkConfig } from '../utils/contract';

function BlockchainPanel() {
  const { isConnected, isCorrectNetwork, chainId } = useWeb3();
  const networkConfig = getNetworkConfig();

  return (
    <div className="blockchain-panel glass-card" id="blockchain-info-panel">
      <div className="blockchain-panel-info">
        <span className="chain-icon">⛓️</span>
        <div className="chain-details">
          <div className="chain-name">{networkConfig.name}</div>
          <div className="chain-id">
            Chain ID: {networkConfig.chainId} 
            {isConnected && ` • Connected: ${chainId}`}
          </div>
        </div>
      </div>
      <div className="blockchain-panel-badges">
        <span className="badge badge-blockchain">⛓️ Stored on Blockchain</span>
        <span className="badge badge-verified">✓ Verified by Smart Contract</span>
        {isConnected && isCorrectNetwork && (
          <span className="badge badge-verified">🟢 Connected</span>
        )}
      </div>
    </div>
  );
}

export default BlockchainPanel;
