import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Dans une appli React, changer de page ne recharge pas le navigateur :
// il garde la position de défilement de la page précédente.
// Ce composant remonte en haut à chaque changement d'adresse.
// On regarde seulement le chemin (/recipes/1) : changer d'onglet (?scope=public)
// ne fait pas remonter la page.
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
