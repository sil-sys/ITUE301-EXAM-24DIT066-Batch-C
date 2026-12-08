import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, role, logout } = useAuth();
  if (!user) return null;
  return (
    <header className="navbar">
      <Link className="brand" to="/book"><span className="brand-mark">M</span> MediSlot</Link>
      <nav>
        <NavLink to="/book">Book</NavLink>
        <NavLink to="/my-appointments">My appointments</NavLink>
        {role === 'doctor' && <NavLink to="/doctor">Doctor panel</NavLink>}
      </nav>
      <div className="nav-user">
        <span>{user.name}</span>
        <button className="button button-quiet" onClick={logout}>Log out</button>
      </div>
    </header>
  );
}
