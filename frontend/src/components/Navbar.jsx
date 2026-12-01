import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <span className="navbar-brand">Recettes</span>
      {user ? (
        <>
          <NavLink to="/recipes">Recettes</NavLink>
          <NavLink to="/ingredients">Ingrédients</NavLink>
          <NavLink to="/lists">Mes listes</NavLink>
          {user.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
          <span className="navbar-user">{user.username}</span>
          <button className="navbar-logout" onClick={handleLogout}>Déconnexion</button>
        </>
      ) : (
        <>
          <NavLink to="/login">Connexion</NavLink>
          <NavLink to="/register">Inscription</NavLink>
        </>
      )}
    </nav>
  );
}
