import { useVoting } from '../context/VotingContext';
import BlockchainPanel from '../components/BlockchainPanel';

const BAR_COLORS = [
  'linear-gradient(90deg, #6366f1, #8b5cf6)',
  'linear-gradient(90deg, #06b6d4, #0ea5e9)',
  'linear-gradient(90deg, #10b981, #34d399)',
  'linear-gradient(90deg, #f59e0b, #fbbf24)',
  'linear-gradient(90deg, #f43f5e, #fb7185)',
  'linear-gradient(90deg, #8b5cf6, #a78bfa)',
];

function Results() {
  const { candidates, totalVotes, electionInfo, loading, loadData } = useVoting();

  const sortedCandidates = [...candidates].sort((a, b) => b.voteCount - a.voteCount);
  const maxVotes = sortedCandidates.length > 0 ? sortedCandidates[0].voteCount : 0;

  return (
    <div className="page-enter">
      <div className="container">
        <div className="page-header">
          <h1>📊 <span className="gradient-text">Election Results</span></h1>
          <p>Real-time results fetched directly from the blockchain. Every vote is verifiable on-chain.</p>
        </div>

        <BlockchainPanel />

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card glass-card">
            <div className="stat-icon">🗳️</div>
            <div className="stat-value gradient-text">{totalVotes}</div>
            <div className="stat-label">Total Votes Cast</div>
          </div>
          <div className="stat-card glass-card">
            <div className="stat-icon">👥</div>
            <div className="stat-value gradient-text">{candidates.length}</div>
            <div className="stat-label">Candidates</div>
          </div>
          <div className="stat-card glass-card">
            <div className="stat-icon">{electionInfo?.isActive ? '🟢' : '🔴'}</div>
            <div className="stat-value gradient-text">{electionInfo?.isActive ? 'Active' : 'Ended'}</div>
            <div className="stat-label">Election Status</div>
          </div>
          <div className="stat-card glass-card">
            <div className="stat-icon">⛓️</div>
            <div className="stat-value gradient-text">Live</div>
            <div className="stat-label">Blockchain Data</div>
          </div>
        </div>

        {/* Refresh */}
        <div style={{ textAlign: 'right', marginBottom: '20px' }}>
          <button className="btn btn-secondary btn-sm" onClick={loadData} disabled={loading} id="refresh-results-btn">
            {loading ? '⏳ Loading...' : '🔄 Refresh from Blockchain'}
          </button>
        </div>

        {/* Results Bars */}
        {candidates.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📊</div>
            <h3>No Results Yet</h3>
            <p>No candidates have been registered. Deploy the smart contract first.</p>
          </div>
        ) : (
          <div className="results-list">
            {sortedCandidates.map((candidate, index) => {
              const percentage = totalVotes > 0 ? ((candidate.voteCount / totalVotes) * 100) : 0;
              const isWinner = index === 0 && candidate.voteCount > 0;
              const originalIndex = candidates.findIndex((c) => c.id === candidate.id);

              return (
                <div
                  key={candidate.id}
                  className={`result-item glass-card animate-fade-in-up stagger-${Math.min(index + 1, 5)} ${isWinner ? 'winner' : ''}`}
                  id={`result-item-${candidate.id}`}
                >
                  <div className="result-header">
                    <div className="result-candidate">
                      <div
                        className="result-avatar"
                        style={{ background: BAR_COLORS[originalIndex % BAR_COLORS.length] }}
                      >
                        {index + 1}
                      </div>
                      <div>
                        <div className="result-name">
                          {candidate.name}
                          {isWinner && <span className="winner-badge" style={{ marginLeft: '8px' }}>🏆 Leading</span>}
                        </div>
                        <div className="result-party">{candidate.party}</div>
                      </div>
                    </div>
                    <div className="result-stats">
                      <div className="result-percentage gradient-text">{percentage.toFixed(1)}%</div>
                      <div className="result-count">{candidate.voteCount} vote{candidate.voteCount !== 1 ? 's' : ''}</div>
                    </div>
                  </div>
                  <div className="result-bar-track">
                    <div
                      className="result-bar-fill"
                      style={{
                        width: `${percentage}%`,
                        background: BAR_COLORS[originalIndex % BAR_COLORS.length],
                      }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Blockchain verification note */}
        <div style={{ textAlign: 'center', marginTop: '40px', padding: '20px' }}>
          <span className="badge badge-blockchain" style={{ fontSize: '0.85rem', padding: '8px 16px' }}>
            ⛓️ All results are fetched directly from the blockchain smart contract
          </span>
        </div>
      </div>
    </div>
  );
}

export default Results;
