import { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch, clearToken, getToken, saveToken } from '../api/client.js';

const AuthContext = createContext(null);

// Toutes les minutes, tant que l'onglet est visible, on signale à l'API
// qu'on est toujours là (compteur « en ligne » de l'accueil admin)
const SIGNAL_MS = 60 * 1000;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    apiFetch('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  const connecte = user !== null;
  useEffect(() => {
    if (!connecte) return;
    function signal() {
      if (document.visibilityState !== 'visible') return;
      apiFetch('/auth/me').catch((err) => {
        // Session expirée pendant qu'on était sur le site
        if (err.status === 401) {
          clearToken();
          setUser(null);
        }
      });
    }
    const timer = setInterval(signal, SIGNAL_MS);
    document.addEventListener('visibilitychange', signal);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', signal);
    };
  }, [connecte]);

  // remember : « Se souvenir de moi » (session de 30 jours qui survit à la fermeture du navigateur)
  async function login(email, password, remember = false) {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: { email, password, remember },
    });
    saveToken(data.token, remember);
    setUser(data.user);
  }

  async function register(username, email, password) {
    await apiFetch('/auth/register', {
      method: 'POST',
      body: { username, email, password },
    });
    await login(email, password);
  }

  function logout() {
    // On prévient l'API (compteur « en ligne ») sans attendre la réponse
    apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    clearToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
