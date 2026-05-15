import { useVoting } from '../context/VotingContext';
import { useWeb3 } from '../context/Web3Context';
import BlockchainPanel from '../components/BlockchainPanel';
import { formatAddress, getNetworkConfig } from '../utils/contract';

function BlockchainActivity() {
  const { txHistory, electionInfo, candidates, totalVotes } = useVoting();
  const { account, isConnected } = useWeb3();
  const networkConfig = getNetworkConfig();

  return (
    <div className="page-enter">
      <div className="container">
        <div className="page-header">
          <h1>⛓️ <span className="gradient-text">Blockchain Activity</span></h1>
          <p>Live feed of all blockchain transactions and smart contract interactions in this voting system.</p>
        </div>

        <BlockchainPanel />

        {/* Smart Contract Info */}
        <div className="section-title">
          <h2>📋 Smart Contract Details</h2>
          <span className="section-badge badge badge-verified">✓ Deployed & Verified</span>
        </div>

        <div className="glass-card" style={{ padding: '24px', marginBottom: '32px' }} id="contract-details">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Network</div>
              <div style={{ fontWeight: 600 }}>{networkConfig.name}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Chain ID</div>
              <div style={{ fontFamily: 'var(--font-mono)' }}>{networkConfig.chainId}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Currency</div>
              <div>{networkConfig.currencySymbol}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Status</div>
              <div style={{ color: 'var(--accent-emerald)' }}>🟢 Connected</div>
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Election</div>
              <div>{electionInfo?.name || 'Loading...'}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Total On-Chain Votes</div>
              <div style={{ fontWeight: 700, color: 'var(--accent-indigo)' }}>{totalVotes}</div>
            </div>
          </div>
        </div>

        {/* Connected Wallet */}
        {isConnected && (
          <>
            <div className="section-title">
              <h2>🦊 Connected Wallet</h2>
            </div>
            <div className="glass-card" style={{ padding: '20px', marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }} id="wallet-details">
              <span className="wallet-dot"></span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>{account}</span>
              <span className="badge badge-verified">✓ Authenticated</span>
            </div>
          </>
        )}

        {/* On-Chain Data */}
        <div className="section-title">
          <h2>📦 On-Chain Candidate Data</h2>
          <span className="section-badge badge badge-blockchain">⛓️ Live from Blockchain</span>
        </div>

        <div className="activity-feed" style={{ marginBottom: '32px' }}>
          {candidates.map((candidate, index) => (
            <div key={candidate.id} className="activity-item glass-card" id={`onchain-candidate-${candidate.id}`}>
              <div className="activity-icon activity-icon-deploy">📋</div>
              <div className="activity-body">
                <div className="activity-title">
                  Candidate #{candidate.id}: {candidate.name}
                </div>
                <div className="activity-details">
                  <span className="activity-detail">Party: <strong>{candidate.party}</strong></span>
                  <span className="activity-detail">Votes: <strong>{candidate.voteCount}</strong></span>
                  <span className="activity-detail">
                    <span className="badge badge-blockchain" style={{ fontSize: '0.7rem' }}>⛓️ Stored on Blockchain</span>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Transaction History */}
        <div className="section-title">
          <h2>📜 Transaction History</h2>
          <span className="section-badge badge badge-verified">✓ Verified by Smart Contract</span>
        </div>

        {txHistory.length === 0 ? (
          <div className="empty-state glass-card" style={{ padding: '40px' }}>
            <div className="empty-state-icon">📜</div>
            <h3>No Transactions Yet</h3>
            <p>
              {isConnected
                ? 'Cast a vote to see blockchain transactions appear here in real-time.'
                : 'Connect your wallet and cast a vote to see blockchain activity.'}
            </p>
          </div>
        ) : (
          <div className="activity-feed">
            {txHistory.map((tx, index) => (
              <div key={index} className="activity-item glass-card animate-fade-in-up" id={`tx-history-${index}`}>
                <div className="activity-icon activity-icon-vote">🗳️</div>
                <div className="activity-body">
                  <div className="activity-title">
                    Vote Cast for {tx.candidateName}
                  </div>
                  <div className="activity-details">
                    <span className="activity-detail">Block: <strong>{tx.blockNumber}</strong></span>
                    <span className="activity-detail">Gas: <strong>{tx.gasUsed}</strong></span>
                    <span className="activity-detail">Status: <strong style={{ color: 'var(--accent-emerald)' }}>✅ Confirmed</strong></span>
                  </div>
                  {tx.hash && (
                    <div style={{ marginTop: '8px' }}>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Tx Hash: </span>
                      {tx.explorerUrl ? (
                        <a href={tx.explorerUrl} target="_blank" rel="noopener noreferrer" className="activity-hash">
                          {tx.hash}
                        </a>
                      ) : (
                        <span className="activity-hash">{tx.hash}</span>
                      )}
                    </div>
                  )}
                </div>
                <span className="activity-time">
                  {tx.timestamp ? new Date(tx.timestamp).toLocaleTimeString() : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default BlockchainActivity;
