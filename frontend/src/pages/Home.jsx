import { Link } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { useVoting } from '../context/VotingContext';

function Home() {
  const { isConnected, connectWallet, isMetaMaskInstalled } = useWeb3();
  const { electionInfo, totalVotes, candidates } = useVoting();

  const features = [
    {
      icon: '🔒',
      title: 'Immutable & Tamper-Proof',
      desc: 'Every vote is permanently recorded on the blockchain. Once cast, it cannot be altered, deleted, or fabricated by anyone.',
    },
    {
      icon: '👁️',
      title: 'Fully Transparent',
      desc: 'All voting data is publicly verifiable on the blockchain. Anyone can audit the results independently.',
    },
    {
      icon: '⚡',
      title: 'Real-Time Results',
      desc: 'Vote counts update instantly as transactions are confirmed on-chain. No waiting for manual counting.',
    },
    {
      icon: '🛡️',
      title: 'Smart Contract Secured',
      desc: 'Voting rules are enforced by code on the blockchain. No human intervention, no manipulation possible.',
    },
    {
      icon: '🌐',
      title: 'Decentralized',
      desc: 'No central authority controls the election. The blockchain network distributes trust across thousands of nodes.',
    },
    {
      icon: '🦊',
      title: 'MetaMask Integration',
      desc: 'Connect your wallet, sign transactions, and vote securely using your personal blockchain identity.',
    },
  ];

  return (
    <div className="page-enter">
      <div className="container">
        {/* Hero Section */}
        <section className="hero" id="hero-section">
          <div className="hero-badge animate-fade-in-up stagger-1">
            ⛓️ Powered by Blockchain Technology
          </div>

          <h1 className="animate-fade-in-up stagger-2">
            <span className="gradient-text">Decentralized</span> Voting
            <br />
            for a <span className="gradient-text-accent">Transparent</span> Future
          </h1>

          <p className="animate-fade-in-up stagger-3">
            Cast your vote with complete confidence. Every vote is permanently recorded
            on the blockchain, ensuring transparency, immutability, and trust in the
            democratic process.
          </p>

          <div className="hero-actions animate-fade-in-up stagger-4">
            {isConnected ? (
              <Link to="/vote" className="btn btn-primary btn-lg" id="start-voting-btn">
                🗳️ Start Voting
              </Link>
            ) : (
              <button
                className="btn btn-primary btn-lg"
                onClick={connectWallet}
                id="hero-connect-btn"
              >
                {isMetaMaskInstalled ? '🦊 Connect Wallet to Vote' : '🦊 Install MetaMask'}
              </button>
            )}
            <Link to="/results" className="btn btn-secondary btn-lg" id="view-results-btn">
              📊 View Live Results
            </Link>
          </div>
        </section>

        {/* Live Stats */}
        <div className="stats-grid animate-fade-in-up stagger-5">
          <div className="stat-card glass-card" id="stat-candidates">
            <div className="stat-icon">👥</div>
            <div className="stat-value gradient-text">{candidates.length}</div>
            <div className="stat-label">Registered Candidates</div>
          </div>
          <div className="stat-card glass-card" id="stat-votes">
            <div className="stat-icon">🗳️</div>
            <div className="stat-value gradient-text">{totalVotes}</div>
            <div className="stat-label">Total Votes Cast</div>
          </div>
          <div className="stat-card glass-card" id="stat-status">
            <div className="stat-icon">{electionInfo?.isActive ? '🟢' : '🔴'}</div>
            <div className="stat-value gradient-text">{electionInfo?.isActive ? 'Active' : 'Ended'}</div>
            <div className="stat-label">Election Status</div>
          </div>
          <div className="stat-card glass-card" id="stat-chain">
            <div className="stat-icon">⛓️</div>
            <div className="stat-value gradient-text">On-Chain</div>
            <div className="stat-label">All Data Stored</div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="features-grid">
          {features.map((feature, i) => (
            <div key={i} className={`feature-card glass-card animate-fade-in-up stagger-${Math.min(i + 1, 5)}`}>
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Home;
