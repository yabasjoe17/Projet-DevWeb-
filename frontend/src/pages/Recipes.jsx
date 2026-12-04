import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, BookOpen, Plus, Search } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import RecipeCard from '../components/RecipeCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { majuscule } from '@/lib/format';
import { useTitre } from '@/lib/useTitre';
import { cn } from '@/lib/utils';

// Onglets de la page : chacun correspond au paramètre ?scope= de l'API
const ONGLETS = [
  { scope: 'mine', label: 'Mes recettes' },
  { scope: 'public', label: 'Recettes publiques' },
  { scope: 'all', label: 'Toutes', adminOnly: true },
];

// Recherche sans tenir compte des majuscules ni des accents (« tiramisu » trouve « Tiramisù »)
function normaliser(texte) {
  return (texte ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

export default function Recipes() {
  const { user } = useAuth();
  useTitre('Recettes');
  // L'onglet est gardé dans l'URL (/recipes?scope=public) : le bouton Retour y ramène
  const [searchParams, setSearchParams] = useSearchParams();
  const onglets = ONGLETS.filter((o) => !o.adminOnly || user.role === 'admin');
  const scope = onglets.some((o) => o.scope === searchParams.get('scope'))
    ? searchParams.get('scope')
    : 'mine';

  const [recipes, setRecipes] = useState([]);
  const [recherche, setRecherche] = useState('');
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

  // Mêmes règles que le backend : seul l'auteur modifie, l'auteur ou un admin supprime
  function actions(r) {
    const estAuteur = r.user_id === user.id;
    if (!estAuteur && user.role !== 'admin') return null;
    return (
      <>
        {estAuteur && (
          <Button variant="outline" size="sm" asChild>
            <Link to={`/recipes/${r.id}/edit`}>Modifier</Link>
          </Button>
        )}
        <Button variant="destructive" size="sm" onClick={() => setASupprimer(r)}>
          Supprimer
        </Button>
      </>
    );
  }

  const motCle = normaliser(recherche.trim());
  const visibles = motCle
    ? recipes.filter((r) => normaliser(r.title).includes(motCle) || normaliser(r.author).includes(motCle))
    : recipes;

  function changerOnglet(nouveau) {
    setRecherche('');
    setSearchParams({ scope: nouveau });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Recettes</h1>
          <p className="mt-1 text-muted-foreground">Tes recettes et celles que les autres partagent.</p>
        </div>
        <Button variant="brand" asChild>
          <Link to="/recipes/new">
            <Plus /> Nouvelle recette
          </Link>
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {onglets.map((o) => (
            <button
              key={o.scope}
              type="button"
              onClick={() => changerOnglet(o.scope)}
              aria-pressed={o.scope === scope}
              className={cn(
                'rounded-full border-[1.5px] px-4 py-1.5 text-sm font-semibold transition-colors',
                o.scope === scope
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border hover:border-foreground/40'
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Chercher une recette..."
            aria-label="Chercher une recette"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading ? (
        <p className="text-muted-foreground">Chargement...</p>
      ) : visibles.length === 0 ? (
        motCle ? (
          <EmptyState
            icon={Search}
            titre="Aucune recette trouvée"
            texte={`Rien ne correspond à « ${recherche.trim()} ».`}
            action={
              <Button variant="outline" onClick={() => setRecherche('')}>
                Effacer la recherche
              </Button>
            }
          />
        ) : scope === 'mine' ? (
          <EmptyState
            icon={BookOpen}
            titre="Tu n'as pas encore de recette"
            texte="Ajoute ta première recette : elle restera privée tant que tu ne la partages pas."
            action={
              <Button variant="brand" asChild>
                <Link to="/recipes/new">
                  <Plus /> Créer ma première recette
                </Link>
              </Button>
            }
          />
        ) : (
          <EmptyState icon={BookOpen} titre="Aucune recette ici pour le moment" />
        )
      ) : (
        <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {visibles.map((r) => (
            <RecipeCard key={r.id} recette={r} estAMoi={r.user_id === user.id} actions={actions(r)} />
          ))}
        </div>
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
