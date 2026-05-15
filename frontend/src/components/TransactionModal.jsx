import { useVoting } from '../context/VotingContext';

function TransactionModal() {
  const { transactionState, resetTransaction } = useVoting();
  const { status, hash, blockNumber, gasUsed, gasFee, error, candidateName, explorerUrl } = transactionState;

  const getIcon = () => {
    switch (status) {
      case 'pending': return '⏳';
      case 'confirming': return '⛓️';
      case 'confirmed': return '✅';
      case 'error': return '❌';
      default: return '📝';
    }
  };

  const getTitle = () => {
    switch (status) {
      case 'pending': return 'Processing Vote on Blockchain...';
      case 'confirming': return '⛓️ Confirming on Blockchain...';
      case 'confirmed': return '🎉 Vote Confirmed!';
      case 'error': return 'Transaction Failed';
      default: return 'Processing...';
    }
  };

  const getSubtitle = () => {
    switch (status) {
      case 'pending': return 'Auto-signing transaction with your wallet...';
      case 'confirming': return 'Waiting for blockchain confirmation...';
      case 'confirmed': return `Your vote for ${candidateName} is permanently stored on the blockchain`;
      case 'error': return error;
      default: return '';
    }
  };

  return (
    <div className="tx-modal-overlay" onClick={(e) => {
      if (e.target === e.currentTarget && (status === 'confirmed' || status === 'error')) {
        resetTransaction();
      }
    }}>
      <div className={`tx-modal glass-card ${status === 'confirmed' ? 'tx-modal-success' : ''}`} id="transaction-modal">
        <div className="tx-modal-header">
          {(status === 'pending' || status === 'confirming') && (
            <div className="spinner-container">
              <div className="spinner"></div>
              <div className="spinner-glow"></div>
            </div>
          )}
          {status === 'confirmed' && (
            <div className="tx-success-icon animate-success-bounce">
              <span>✅</span>
              <div className="success-ripple"></div>
              <div className="success-ripple delay"></div>
            </div>
          )}
          {status === 'error' && (
            <div className="tx-modal-icon">❌</div>
          )}
          <h2 className="tx-modal-title">{getTitle()}</h2>
          <p className="tx-modal-subtitle">{getSubtitle()}</p>
          {status === 'confirmed' && (
            <div className="tx-voice-indicator">
              <span className="voice-wave">🔊</span>
              <span>Voice notification played</span>
            </div>
          )}
        </div>

        {(status === 'confirming' || status === 'confirmed') && hash && (
          <div className="tx-details-section">
            <div className="tx-detail">
              <span className="tx-detail-label">Transaction Hash</span>
              <span className="tx-detail-value">
                {explorerUrl ? (
                  <a href={explorerUrl} target="_blank" rel="noopener noreferrer">
                    {hash.slice(0, 10)}...{hash.slice(-8)}
                  </a>
                ) : (
                  <span>{hash.slice(0, 10)}...{hash.slice(-8)}</span>
                )}
              </span>
            </div>

            {status === 'confirmed' && (
              <>
                <div className="tx-detail">
                  <span className="tx-detail-label">Status</span>
                  <span className="tx-detail-value tx-status-confirmed">
                    <span className="status-dot-confirmed"></span>
                    Confirmed
                  </span>
                </div>
                <div className="tx-detail">
                  <span className="tx-detail-label">Block Number</span>
                  <span className="tx-detail-value">{blockNumber}</span>
                </div>
                <div className="tx-detail">
                  <span className="tx-detail-label">Gas Used</span>
                  <span className="tx-detail-value">{gasUsed}</span>
                </div>
                <div className="tx-detail">
                  <span className="tx-detail-label">Gas Fee</span>
                  <span className="tx-detail-value" style={{ color: 'var(--accent-emerald)' }}>Free (0 ETH)</span>
                </div>
                <div className="tx-detail">
                  <span className="tx-detail-label">Candidate</span>
                  <span className="tx-detail-value">{candidateName}</span>
                </div>
                <div className="tx-detail">
                  <span className="tx-detail-label">Storage</span>
                  <span className="tx-detail-value">
                    <span className="badge badge-blockchain">⛓️ Stored on Blockchain</span>
                  </span>
                </div>
                <div className="tx-detail">
                  <span className="tx-detail-label">Signing</span>
                  <span className="tx-detail-value">
                    <span className="badge badge-verified">⚡ Auto-Signed</span>
                  </span>
                </div>
              </>
            )}
          </div>
        )}

        {(status === 'confirmed' || status === 'error') && (
          <div className="tx-modal-actions">
            <button className="btn btn-secondary" onClick={resetTransaction}>
              Close
            </button>
            {explorerUrl && status === 'confirmed' && (
              <a className="btn btn-primary" href={explorerUrl} target="_blank" rel="noopener noreferrer">
                🔗 View on Explorer
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default TransactionModal;
