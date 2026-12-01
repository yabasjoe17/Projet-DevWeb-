import { NavLink } from 'react-router-dom';

// Barre de navigation simple.
// Joe ajoutera : nom de l'utilisateur, déconnexion, lien Admin seulement pour un admin.
export default function Navbar() {
  return (
    <nav className="navbar">
      <span className="navbar-brand">Recettes</span>
      <NavLink to="/recipes">Recettes</NavLink>
      <NavLink to="/ingredients">Ingrédients</NavLink>
      <NavLink to="/lists">Mes listes</NavLink>
      <NavLink to="/login">Connexion</NavLink>
    </nav>
  );
}
