// Fonction commune pour appeler l'API : toutes les pages passent par ici.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Le token est gardé :
//  - dans localStorage si « Se souvenir de moi » est coché (reste après fermeture du navigateur)
//  - dans sessionStorage sinon (effacé quand on ferme l'onglet)
export function getToken() {
  return localStorage.getItem('token') ?? sessionStorage.getItem('token');
}

export function saveToken(token, remember) {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem('token', token);
}

export function clearToken() {
  localStorage.removeItem('token');
  sessionStorage.removeItem('token');
}

// Exemple : apiFetch('/recipes?scope=mine')
//           apiFetch('/lists', { method: 'POST', body: { name: 'Courses' } })
export async function apiFetch(path, options = {}) {
  const headers = { 'Content-Type': 'application/json' };

  // Si l'utilisateur est connecté, on ajoute son token
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(API_URL + path, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  // 204 = supprimé, pas de contenu à lire
  if (response.status === 204) return null;

  // Le backend renvoie toujours du JSON, même pour les erreurs : { error: "..." }
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(data?.error || `Erreur ${response.status}`);
    error.status = response.status; // utile pour réagir à un 401, 404, 409...
    throw error;
  }

  return data;
}
