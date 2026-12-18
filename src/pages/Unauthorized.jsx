
import { Link } from 'react-router-dom';

function Unauthorized() {
  return (
    <div>
      <h1>Access Denied</h1>
      <p>You don't have permission to access this page.</p>
      <Link to="/login">Return to Login</Link>
    </div>
  );
}

export default Unauthorized;
