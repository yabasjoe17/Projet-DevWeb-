import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './Auth.css';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await login(email, password);
      navigate('/recipes');
    } catch (err) {
      setError(err.message);
    }
    setSending(false);
  }

  if (user) return <Navigate to="/recipes" />;

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h1>Connexion</h1>
      {error && <p className="error">{error}</p>}
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label>
        Mot de passe
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </label>
      <button type="submit" disabled={sending}>
        {sending ? 'Connexion...' : 'Se connecter'}
      </button>
      <p>
        Pas encore de compte ? <Link to="/register">Créer un compte</Link>
      </p>
    </form>
  );
}
