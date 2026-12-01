import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './Auth.css';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('Les deux mots de passe ne sont pas pareils');
      return;
    }
    setSending(true);
    try {
      await register(username, email, password);
      navigate('/recipes');
    } catch (err) {
      setError(err.message);
    }
    setSending(false);
  }

  if (user) return <Navigate to="/recipes" />;

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h1>Inscription</h1>
      {error && <p className="error">{error}</p>}
      <label>
        Pseudo
        <input value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} maxLength={30} />
      </label>
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label>
        Mot de passe
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
      </label>
      <label>
        Confirmer le mot de passe
        <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
      </label>
      <button type="submit" disabled={sending}>
        {sending ? 'Création...' : 'Créer mon compte'}
      </button>
      <p>
        Déjà un compte ? <Link to="/login">Se connecter</Link>
      </p>
    </form>
  );
}
