import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function AdminDashboard() {
  const { user, logout } = useAuth();

  // Poll data
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // New poll form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState('');

  // Poll results
  const [results, setResults] = useState({});
  const [loadingResults, setLoadingResults] = useState(null);

  // Fetch all polls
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

  // Add another option
  const addOption = () => {
    setOptions((previous) => [...previous, '']);
  };

  // Update an option
  const updateOption = (index, value) => {
    setOptions((previous) =>
      previous.map((option, i) => i === index ? value : option)
    );
  };

  // Remove an option
  const removeOption = (index) => {
    if (options.length <= 2) {
      setMessage('A poll must have at least two options.');
      return;
    }

    setOptions((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // Create a poll
  const handleCreatePoll = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    const cleanOptions = options.map((option) => option.trim());

    if (cleanOptions.some((option) => !option)) {
      setMessage('Please fill in all poll options.');
      return;
    }

    if (new Set(cleanOptions.map((o) => o.toLowerCase())).size !== cleanOptions.length) {
      setMessage('Poll options must be unique.');
      return;
    }

    if (startsAt && endsAt && new Date(endsAt) <= new Date(startsAt)) {
      setMessage('The ending date must be after the starting date.');
      return;
    }

    setCreating(true);

    try {
      const pollData = {
        title,
        description,
        options: cleanOptions,
        startsAt: startsAt ? new Date(startsAt).toISOString() : null,
        endsAt: endsAt ? new Date(endsAt).toISOString() : null,
      };

      await api.post('/polls', pollData);

      setMessage('Poll created successfully!');
      setTitle('');
      setDescription('');
      setOptions(['', '']);
      setStartsAt('');
      setEndsAt('');

      await fetchPolls();
    } catch (err) {
      setMessage(
        err.response?.data?.message || 'Unable to create poll.'
      );
    } finally {
      setCreating(false);
    }
  };

  // Close a poll
  const handleClosePoll = async (pollId) => {
    const confirmed = window.confirm(
      'Are you sure you want to close this poll?'
    );

    if (!confirmed) return;

    try {
      await api.patch(`/polls/${pollId}/close`);
      setMessage('Poll closed successfully.');
      await fetchPolls();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to close poll.'
      );
    }
  };

  // Delete a poll
  const handleDeletePoll = async (pollId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this poll?'
    );

    if (!confirmed) return;

    try {
      await api.delete(`/polls/${pollId}`);
      setMessage('Poll deleted successfully.');
      setResults((previous) => {
        const updated = { ...previous };
        delete updated[pollId];
        return updated;
      });
      await fetchPolls();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to delete poll.'
      );
    }
  };

  // View poll results
  const handleViewResults = async (pollId) => {
    setLoadingResults(pollId);

    try {
      const response = await api.get(`/polls/${pollId}/results`);

      setResults((previous) => ({
        ...previous,
        [pollId]: response.data,
      }));
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load poll results.'
      );
    } finally {
      setLoadingResults(null);
    }
  };

  return (
    <div>
      <header>
        <h1>Admin Dashboard</h1>
        <p>Welcome, {user?.name}!</p>
        <p>Role: {user?.role}</p>
        <button onClick={logout}>Logout</button>
      </header>

      <hr />

      <h2>Create a New Poll</h2>

      <form onSubmit={handleCreatePoll}>
        <div>
          <label>Poll Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter poll question"
            required
          />
        </div>

        <div>
          <label>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter poll description (optional)"
          />
        </div>

        <h3>Poll Options</h3>

        {options.map((option, index) => (
          <div key={index}>
            <input
              type="text"
              value={option}
              onChange={(e) => updateOption(index, e.target.value)}
              placeholder={`Option ${index + 1}`}
              required
            />

            <button
              type="button"
              onClick={() => removeOption(index)}
              disabled={options.length <= 2}
            >
              Remove
            </button>
          </div>
        ))}

        <button type="button" onClick={addOption}>
          + Add Option
        </button>

        <h3>Voting Schedule (Optional)</h3>

        <div>
          <label>Start Date and Time</label>
          <input
            type="datetime-local"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
          />
        </div>

        <div>
          <label>End Date and Time</label>
          <input
            type="datetime-local"
            value={endsAt}
            onChange={(e) => setEndsAt(e.target.value)}
          />
        </div>

        <button type="submit" disabled={creating}>
          {creating ? 'Creating...' : 'Create Poll'}
        </button>
      </form>

      {message && <p style={{ color: 'green' }}>{message}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <hr />

      <h2>Manage Polls</h2>

      {loading ? (
        <p>Loading polls...</p>
      ) : polls.length === 0 ? (
        <p>No polls have been created yet.</p>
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

            <p>Status: <strong>{poll.status}</strong></p>

            <p>Options:</p>
            <ul>
              {poll.options.map((option) => (
                <li key={option.optionId}>{option.text}</li>
              ))}
            </ul>

            {poll.status === 'ACTIVE' && (
              <button onClick={() => handleClosePoll(poll.id)}>
                Close Poll
              </button>
            )}

            <button onClick={() => handleViewResults(poll.id)}>
              {loadingResults === poll.id
                ? 'Loading Results...'
                : 'View Results'}
            </button>

            <button onClick={() => handleDeletePoll(poll.id)}>
              Delete Poll
            </button>

            {results[poll.id] && (
              <div>
                <h4>Poll Results</h4>

                <p>
                  Total Votes: {results[poll.id].totalVotes}
                </p>

                {results[poll.id].results.map((result) => (
                  <div key={result.optionId}>
                    <p>
                      {result.text}: {result.votes} votes
                      ({result.percentage}%)
                    </p>

                    <progress
                      value={result.percentage}
                      max="100"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default AdminDashboard;
