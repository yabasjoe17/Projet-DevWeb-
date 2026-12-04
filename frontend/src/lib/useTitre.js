import { useEffect } from 'react';

// Titre de l'onglet du navigateur : « Tiramisù · Ma Cuisine »
export function useTitre(titre) {
  useEffect(() => {
    document.title = titre ? `${titre} · Ma Cuisine` : 'Ma Cuisine';
  }, [titre]);
}
