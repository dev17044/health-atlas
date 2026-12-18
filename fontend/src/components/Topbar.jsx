import { useNavigate } from 'react-router-dom';
import { HeartPulse } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <header className="topbar">
      <div className="topbar-logo">
        <HeartPulse size={24} />
        <strong>Health Atlas</strong>
      </div>

      <div className="topbar-user">
        <div className="avatar">{user.name[0]}</div>
        <div className="topbar-name">
          <strong>{user.name}</strong>
          <small className="muted capitalize">{user.role}</small>
        </div>
        <button className="btn btn-outline btn-sm" onClick={handleLogout}>Logout</button>
      </div>
    </header>
  );
}
