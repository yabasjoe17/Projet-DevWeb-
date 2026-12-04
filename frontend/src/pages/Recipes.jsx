import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, Plus } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import DataTable from '../components/DataTable.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import RecipeImage from '../components/RecipeImage.jsx';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { majuscule } from '@/lib/format';

// Onglets de la page : chacun correspond au paramètre ?scope= de l'API
const ONGLETS = [
  { scope: 'mine', label: 'Mes recettes' },
  { scope: 'public', label: 'Recettes publiques' },
  { scope: 'all', label: 'Toutes', adminOnly: true },
];

export default function Recipes() {
  const { user } = useAuth();
  // L'onglet est gardé dans l'URL (/recipes?scope=public) : le bouton Retour y ramène
  const [searchParams, setSearchParams] = useSearchParams();
  const onglets = ONGLETS.filter((o) => !o.adminOnly || user.role === 'admin');
  const scope = onglets.some((o) => o.scope === searchParams.get('scope'))
    ? searchParams.get('scope')
    : 'mine';

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [aSupprimer, setASupprimer] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    // "ignore" évite d'afficher une réponse arrivée après un changement d'onglet
    let ignore = false;
    setLoading(true);
    setError('');
    apiFetch(`/recipes?scope=${scope}`)
      .then((data) => !ignore && setRecipes(data.data))
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [scope]);

  async function confirmerSuppression() {
    setDeleting(true);
    try {
      await apiFetch(`/recipes/${aSupprimer.id}`, { method: 'DELETE' });
      setRecipes((liste) => liste.filter((r) => r.id !== aSupprimer.id));
      setASupprimer(null);
    } catch (err) {
      setError(err.message);
      setASupprimer(null);
    }
    setDeleting(false);
  }

  const columns = [
    {
      key: 'title',
      label: 'Titre',
      render: (r) => (
        <Link to={`/recipes/${r.id}`} className="flex items-center gap-3 font-medium hover:underline">
          <RecipeImage src={r.image_url} alt="" className="size-10 shrink-0" />
          {majuscule(r.title)}
        </Link>
      ),
    },
    // L'auteur ne sert à rien dans "Mes recettes" : c'est toujours moi
    ...(scope === 'mine' ? [] : [{ key: 'author', label: 'Auteur', render: (r) => majuscule(r.author) }]),
    { key: 'prep_time', label: 'Préparation', render: (r) => (r.prep_time != null ? `${r.prep_time} min` : '—') },
    { key: 'servings', label: 'Personnes', render: (r) => r.servings ?? '—' },
    {
      key: 'is_public',
      label: 'Visibilité',
      render: (r) => (
        <Badge variant={r.is_public ? 'secondary' : 'outline'}>{r.is_public ? 'Publique' : 'Privée'}</Badge>
      ),
    },
  ];

  // Mêmes règles que le backend : seul l'auteur modifie, l'auteur ou un admin supprime
  function renderActions(r) {
    const estAuteur = r.user_id === user.id;
    return (
      <>
        {estAuteur && (
          <Button variant="outline" size="sm" asChild>
            <Link to={`/recipes/${r.id}/edit`}>Modifier</Link>
          </Button>
        )}
        {(estAuteur || user.role === 'admin') && (
          <Button variant="destructive" size="sm" onClick={() => setASupprimer(r)}>
            Supprimer
          </Button>
        )}
      </>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold tracking-tight">Recettes</h1>
        <Button variant="brand" asChild>
          <Link to="/recipes/new">
            <Plus /> Nouvelle recette
          </Link>
        </Button>
      </div>

      <div className="flex gap-2">
        {onglets.map((o) => (
          <Button
            key={o.scope}
            variant={o.scope === scope ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSearchParams({ scope: o.scope })}
          >
            {o.label}
          </Button>
        ))}
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading ? (
        <p className="text-muted-foreground">Chargement...</p>
      ) : (
        // key={scope} : on repart d'une recherche vide et de la page 1 à chaque onglet
        <DataTable
          key={scope}
          columns={columns}
          data={recipes}
          renderActions={renderActions}
          emptyMessage={
            scope === 'mine' && recipes.length === 0 ? "Tu n'as pas encore de recette." : 'Aucune recette trouvée.'
          }
        />
      )}

      <ConfirmModal
        open={aSupprimer !== null}
        message={`Supprimer la recette « ${majuscule(aSupprimer?.title)} » ? Cette action est définitive.`}
        onConfirm={confirmerSuppression}
        onCancel={() => setASupprimer(null)}
        loading={deleting}
      />
    </div>
  );
}
