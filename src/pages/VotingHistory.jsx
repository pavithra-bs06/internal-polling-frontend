import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function VotingHistory() {
  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchVotingHistory = async () => {
      try {
        const response = await api.get('/votes/me');
        setVotes(response.data.votes);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load your voting history.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchVotingHistory();
  }, []);

  if (loading) {
    return <p>Loading your voting history...</p>;
  }

  return (
    <div>
      <h1>My Voting History</h1>

      <Link to="/user/dashboard">Back to Dashboard</Link>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!error && votes.length === 0 ? (
        <p>You haven't voted in any polls yet.</p>
      ) : (
        votes.map((vote) => (
          <div
            key={`${vote.pollId}-${vote.votedAt}`}
            style={{
              border: '1px solid #ccc',
              padding: '16px',
              margin: '15px 0',
              borderRadius: '8px',
            }}
          >
            <h3>{vote.pollTitle}</h3>

            <p>Your selected answer: <strong>{vote.optionText}</strong></p>

            <p>Poll status: {vote.pollStatus}</p>

            <p>
              Voted on: {new Date(vote.votedAt).toLocaleString()}
            </p>
          </div>
        ))
      )}
    </div>
  );
}

export default VotingHistory;
