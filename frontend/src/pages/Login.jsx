import { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import './Login.css'; // I will create a companion CSS or use inline classes if applicable, but I'll make a CSS file to be safe.

function Login() {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const { login, isConnecting, error } = useWeb3();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userId || !password) return;
    
    await login(userId, password);
  };

  return (
    <div className="login-container animate-fade-in-up">
      <div className="login-card glass-card">
        <div className="login-header">
          <span className="login-logo">⛓️</span>
          <h2>Welcome Back</h2>
          <p>Sign in to the Blockchain Voting System</p>
        </div>

        {error && (
          <div className="login-error">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="userId">User ID</label>
            <input
              type="text"
              id="userId"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="Enter your User ID (e.g., admin or voter1)"
              required
              disabled={isConnecting}
              className="login-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              disabled={isConnecting}
              className="login-input"
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary login-btn"
            disabled={isConnecting}
          >
            {isConnecting ? (
              <span className="loading-spinner"></span>
            ) : (
              'Access Voting Portal'
            )}
          </button>
        </form>

        <div className="login-footer">
          <p className="login-hint">
            <strong>Demo Credentials:</strong><br />
            Admin: <code>admin</code> / <code>admin123</code><br />
            Voters: <code>voter1</code> to <code>voter10</code> / <code>voter123</code>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
