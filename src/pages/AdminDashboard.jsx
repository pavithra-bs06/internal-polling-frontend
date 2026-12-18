
import { useAuth } from '../context/AuthContext';

function AdminDashboard() {
  const { user, logout } = useAuth();

  return (
    <div>
      <h1>Admin Dashboard</h1>
      <h2>Welcome, {user?.name}!</h2>
      <p>Role: {user?.role}</p>
      <p>Poll creation and results management will appear here.</p>

      <button onClick={logout}>Logout</button>
    </div>
  );
}

export default AdminDashboard;
