import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Link } from 'react-router-dom';

function UserDashboard() {
  const { user, logout } = useAuth();

  const [polls, setPolls] = useState([]);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [loading, setLoading] = useState(true);
  const [votingPoll, setVotingPoll] = useState(null);
  const [messages, setMessages] = useState({});
  const [error, setError] = useState('');

  // Fetch active polls from the backend
  const fetchPolls = async () => {
    try {
      setError('');

      const response = await api.get('/polls');

      setPolls(response.data.polls);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load polls.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolls();
  }, []);

  // Update selected option for a particular poll
  const handleOptionChange = (pollId, optionId) => {
    setSelectedOptions((previous) => ({
      ...previous,
      [pollId]: optionId,
    }));
  };

  // Submit vote
  const handleVote = async (pollId) => {
    const optionId = selectedOptions[pollId];

    if (!optionId) {
      setMessages((previous) => ({
        ...previous,
        [pollId]: 'Please select an option first.',
      }));
      return;
    }

    setVotingPoll(pollId);

    try {
      await api.post(`/polls/${pollId}/vote`, {
        optionId,
      });

      setMessages((previous) => ({
        ...previous,
        [pollId]: 'Your vote has been recorded successfully!',
      }));

      // Refresh polls to update voting status
      await fetchPolls();
    } catch (err) {
      setMessages((previous) => ({
        ...previous,
        [pollId]:
          err.response?.data?.message || 'Unable to submit your vote.',
      }));
    } finally {
      setVotingPoll(null);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  if (loading) {
    return <p>Loading polls...</p>;
  }

  return (
    <div>
     <header>
  <h1>User Dashboard</h1>
  <p>Welcome, {user?.name}!</p>

  <Link to="/user/history">My Voting History</Link>

  <button onClick={handleLogout}>Logout</button>
</header>

      <hr />

      <h2>Available Polls</h2>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {polls.length === 0 ? (
        <p>There are currently no active polls.</p>
      ) : (
        polls.map((poll) => (
          <div
            key={poll.id}
            style={{
              border: '1px solid #ccc',
              padding: '20px',
              marginBottom: '20px',
              borderRadius: '8px',
            }}
          >
            <h3>{poll.title}</h3>

            {poll.description && <p>{poll.description}</p>}

            {poll.hasVoted ? (
              <p style={{ color: 'green' }}>
                You have already voted in this poll.
              </p>
            ) : (
              <>
                <p>Select your answer:</p>

                {poll.options.map((option) => (
                  <label
                    key={option.optionId}
                    style={{
                      display: 'block',
                      marginBottom: '10px',
                    }}
                  >
                    <input
                      type="radio"
                      name={`poll-${poll.id}`}
                      value={option.optionId}
                      checked={
                        selectedOptions[poll.id] === option.optionId
                      }
                      onChange={() =>
                        handleOptionChange(poll.id, option.optionId)
                      }
                    />

                    {' '}{option.text}
                  </label>
                ))}

                <button
                  onClick={() => handleVote(poll.id)}
                  disabled={votingPoll === poll.id}
                >
                  {votingPoll === poll.id ? 'Submitting...' : 'Submit Vote'}
                </button>
              </>
            )}

            {messages[poll.id] && (
              <p>{messages[poll.id]}</p>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default UserDashboard;

