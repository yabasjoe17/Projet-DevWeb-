import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Clock, Users } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import RecipeImage from '../components/RecipeImage.jsx';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatUnite, majuscule } from '@/lib/format';
import { useTitre } from '@/lib/useTitre';
import EmptyState from '../components/EmptyState.jsx';
import { SearchX } from 'lucide-react';

// Affiche une quantité sans décimales inutiles : 250 et pas 250.0, 0.5 reste 0.5
function formatQuantite(q) {
  return Number.isInteger(q) ? q : q.toLocaleString('fr-FR');
}


export default function RecipeDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [recipe, setRecipe] = useState(null);
  useTitre(recipe ? majuscule(recipe.title) : 'Recette');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [changingVisibility, setChangingVisibility] = useState(false);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');
    setNotFound(false);
    apiFetch(`/recipes/${id}`)
      .then((data) => !ignore && setRecipe(data.recipe))
      .catch((err) => {
        if (ignore) return;
        // Le backend répond 404 aussi pour une recette privée d'un autre utilisateur
        if (err.status === 404) setNotFound(true);
        else setError(err.message);
      })
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [id]);

  async function changerVisibilite() {
    setChangingVisibility(true);
    setError('');
    try {
      const data = await apiFetch(`/recipes/${id}/visibility`, {
        method: 'PATCH',
        body: { is_public: !recipe.is_public },
      });
      setRecipe(data.recipe);
    } catch (err) {
      setError(err.message);
    }
    setChangingVisibility(false);
  }

  async function confirmerSuppression() {
    setDeleting(true);
    try {
      await apiFetch(`/recipes/${id}`, { method: 'DELETE' });
      navigate('/recipes', { replace: true });
    } catch (err) {
      setError(err.message);
      setConfirmOpen(false);
      setDeleting(false);
    }
  }

  // Retour à la page d'avant (garde l'onglet choisi, ex. ?scope=public).
  // Si on est arrivé directement sur cette adresse, il n'y a pas de page d'avant
  // dans l'appli (location.key vaut "default") : on va alors sur la liste.
  function retourner() {
    if (location.key !== 'default') navigate(-1);
    else navigate('/recipes');
  }

  const retour = (
    <Button variant="ghost" size="sm" onClick={retourner}>
      <ArrowLeft /> Retour aux recettes
    </Button>
  );

  if (loading) return <p className="text-muted-foreground">Chargement...</p>;

  if (notFound) {
    return (
      <div className="space-y-4">
        {retour}
        <EmptyState
          icon={SearchX}
          titre="Recette introuvable"
          texte="Cette recette n'existe pas, a été supprimée ou n'est pas publique."
          action={
            <Button variant="brand" asChild>
              <Link to="/recipes">Voir les recettes</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="space-y-4">
        {retour}
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  // Mêmes règles que le backend : seul l'auteur modifie, l'auteur ou un admin
  // change la visibilité et supprime
  const estAuteur = recipe.user_id === user.id;
  const peutGerer = estAuteur || user.role === 'admin';

  return (
    <div className="space-y-6">
      {retour}

      {error && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-extrabold tracking-tight">{majuscule(recipe.title)}</h1>
            <Badge variant={recipe.is_public ? 'secondary' : 'outline'}>
              {recipe.is_public ? 'Publique' : 'Privée'}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Par {estAuteur ? 'toi' : majuscule(recipe.author)}
          </p>
        </div>

        {peutGerer && (
          <div className="flex flex-wrap gap-2">
            {estAuteur && (
              <Button variant="outline" asChild>
                <Link to={`/recipes/${recipe.id}/edit`}>Modifier</Link>
              </Button>
            )}
            <Button variant="outline" onClick={changerVisibilite} disabled={changingVisibility}>
              {recipe.is_public ? 'Rendre privée' : 'Rendre publique'}
            </Button>
            <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
              Supprimer
            </Button>
          </div>
        )}
      </div>

      {/* Pas de grand bloc vide si la recette n'a pas de photo ou si le lien est cassé */}
      <RecipeImage
        src={recipe.image_url}
        alt={recipe.title}
        placeholder={false}
        className="h-72 w-full sm:h-96"
      />


      {recipe.description && <p className="text-lg">{recipe.description}</p>}

      <div className="flex gap-6 text-sm text-muted-foreground">
        {recipe.prep_time != null && (
          <span className="flex items-center gap-1.5">
            <Clock className="size-4" /> {recipe.prep_time} min
          </span>
        )}
        {recipe.servings != null && (
          <span className="flex items-center gap-1.5">
            <Users className="size-4" /> {recipe.servings} personne{recipe.servings > 1 ? 's' : ''}
          </span>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_2fr]">
        <Card>
          <CardHeader>
            <CardTitle>Ingrédients</CardTitle>
          </CardHeader>
          <CardContent>
            {recipe.ingredients.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucun ingrédient.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {recipe.ingredients.map((i) => (
                  <li key={i.ingredient_id} className="flex justify-between gap-4">
                    <span>{majuscule(i.name)}</span>
                    <span className="text-muted-foreground">
                      {formatQuantite(i.quantity)} {formatUnite(i.unit, i.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Préparation</CardTitle>
          </CardHeader>
          <CardContent>
            {/* whitespace-pre-line garde les retours à la ligne des étapes */}
            <p className="text-sm leading-relaxed whitespace-pre-line">{recipe.instructions}</p>
          </CardContent>
        </Card>
      </div>

      <ConfirmModal
        open={confirmOpen}
        message={`Supprimer la recette « ${majuscule(recipe.title)} » ? Cette action est définitive.`}
        onConfirm={confirmerSuppression}
        onCancel={() => setConfirmOpen(false)}
        loading={deleting}
      />
    </div>
  );
}
