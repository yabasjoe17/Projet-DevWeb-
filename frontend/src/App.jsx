import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

// Page temporaire : chaque membre remplacera la sienne par la vraie page
function Placeholder({ title }) {
  return (
    <div>
      <h1>{title}</h1>
      <p>Page à venir.</p>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Navigate to="/recipes" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/recipes" element={<Placeholder title="Recettes" />} />
          <Route path="/recipes/new" element={<Placeholder title="Nouvelle recette" />} />
          <Route path="/recipes/:id" element={<Placeholder title="Détail d'une recette" />} />
          <Route path="/recipes/:id/edit" element={<Placeholder title="Modifier une recette" />} />
          <Route path="/ingredients" element={<Placeholder title="Ingrédients" />} />
          <Route path="/lists" element={<Placeholder title="Mes listes" />} />
          <Route path="/lists/:id" element={<Placeholder title="Détail d'une liste" />} />
          <Route path="/admin" element={<Placeholder title="Administration" />} />
          {/* Toute URL inconnue renvoie vers les recettes */}
          <Route path="*" element={<Navigate to="/recipes" />} />
        </Routes>
      </main>
    </>
  );
}
