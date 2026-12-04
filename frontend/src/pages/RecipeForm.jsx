import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import IngredientPicker from '../components/IngredientPicker.jsx';
import RecipeImage from '../components/RecipeImage.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import UniteInput from '../components/UniteInput.jsx';
import { formatUnite } from '@/lib/format';
import { useTitre } from '@/lib/useTitre';
import EmptyState from '../components/EmptyState.jsx';
import { SearchX } from 'lucide-react';

const FORMULAIRE_VIDE = {
  title: '',
  description: '',
  instructions: '',
  prep_time: '',
  servings: '',
  image_url: '',
  is_public: false,
};

// Même page pour /recipes/new (création) et /recipes/:id/edit (modification)
export default function RecipeForm() {
  const { id } = useParams();
  const modeEdition = id !== undefined;
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(FORMULAIRE_VIDE);
  useTitre(modeEdition ? 'Modifier la recette' : 'Nouvelle recette');
  const [lignes, setLignes] = useState([]);
  const [loading, setLoading] = useState(modeEdition);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [invalides, setInvalides] = useState({});
  const [sending, setSending] = useState(false);

  // Le bouton d'envoi est en bas et le message d'erreur en haut :
  // on fait défiler jusqu'au message pour qu'il soit vu
  // (nbErreurs change à chaque envoi raté, même si le message est le même)
  const alerteRef = useRef(null);
  const [nbErreurs, setNbErreurs] = useState(0);
  useEffect(() => {
    if (nbErreurs > 0) alerteRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [nbErreurs]);
  function afficherErreur(message) {
    setError(message);
    setNbErreurs((n) => n + 1);
  }

  // Chaque ligne d'ingrédient a une clé unique pour React (même si on en supprime une)
  const prochaineCle = useRef(0);
  function nouvelleLigne(valeurs = {}) {
    prochaineCle.current += 1;
    return { key: prochaineCle.current, ingredient: null, quantity: '', unit: '', ...valeurs };
  }

  // En modification : on charge la recette pour pré-remplir le formulaire
  useEffect(() => {
    if (!modeEdition) {
      setLignes([nouvelleLigne()]);
      return;
    }
    let ignore = false;
    apiFetch(`/recipes/${id}`)
      .then(({ recipe }) => {
        if (ignore) return;
        // Seul l'auteur peut modifier (le backend refuse aussi les autres)
        if (recipe.user_id !== user.id) {
          setNotFound(true);
          return;
        }
        setForm({
          title: recipe.title,
          description: recipe.description ?? '',
          instructions: recipe.instructions,
          prep_time: recipe.prep_time ?? '',
          servings: recipe.servings ?? '',
          image_url: recipe.image_url ?? '',
          is_public: recipe.is_public,
        });
        setLignes(
          recipe.ingredients.map((i) =>
            nouvelleLigne({
              ingredient: { id: i.ingredient_id, name: i.name, default_unit: null },
              quantity: String(i.quantity),
              unit: formatUnite(i.unit, i.quantity),
            })
          )
        );
      })
      .catch((err) => {
        if (ignore) return;
        if (err.status === 404) setNotFound(true);
        else setError(err.message);
      })
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  function changerChamp(e) {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  }

  function changerLigne(key, changements) {
    setLignes((ls) => ls.map((l) => (l.key === key ? { ...l, ...changements } : l)));
  }

  function choisirIngredient(ligne, ingredient) {
    // On propose l'unité habituelle de l'ingrédient si l'utilisateur n'en a pas mis
    changerLigne(ligne.key, {
      ingredient,
      unit: ligne.unit || formatUnite(ingredient.default_unit, 2),
    });
  }

  // Vérifications avant l'envoi : on renvoie le premier message d'erreur trouvé
  // et on note les champs à encadrer en rouge
  function verifier() {
    const champs = {};
    const messages = [];
    if (!form.title.trim()) {
      champs.title = true;
      messages.push('Le titre est obligatoire.');
    }
    if (!form.instructions.trim()) {
      champs.instructions = true;
      messages.push('Les étapes sont obligatoires.');
    }
    const dejaVus = new Set();
    lignes.forEach((l, i) => {
      if (!l.ingredient) {
        champs[`ingredient-${l.key}`] = true;
        messages.push(`Ligne ${i + 1} : choisis un ingrédient dans la liste.`);
      } else if (dejaVus.has(l.ingredient.id)) {
        champs[`ingredient-${l.key}`] = true;
        messages.push(`« ${l.ingredient.name} » est en double.`);
      } else {
        dejaVus.add(l.ingredient.id);
      }
      if (!(Number(l.quantity) > 0)) {
        champs[`quantity-${l.key}`] = true;
        messages.push(`Ligne ${i + 1} : la quantité doit être supérieure à 0.`);
      }
    });
    setInvalides(champs);
    return messages[0] ?? '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const probleme = verifier();
    if (probleme) {
      afficherErreur(probleme);
      return;
    }
    setError('');
    setSending(true);

    // Les champs vides facultatifs ne sont pas envoyés
    const body = {
      title: form.title.trim(),
      description: form.description.trim(),
      instructions: form.instructions.trim(),
      is_public: form.is_public,
      image_url: form.image_url.trim(),
      ingredients: lignes.map((l) => ({
        ingredient_id: l.ingredient.id,
        quantity: Number(l.quantity),
        unit: l.unit.trim(),
      })),
    };
    if (form.prep_time !== '') body.prep_time = Number(form.prep_time);
    if (form.servings !== '') body.servings = Number(form.servings);

    try {
      const data = await apiFetch(modeEdition ? `/recipes/${id}` : '/recipes', {
        method: modeEdition ? 'PUT' : 'POST',
        body,
      });
      // replace : le bouton Retour du navigateur ne revient pas sur le formulaire envoyé
      navigate(`/recipes/${data.recipe.id}`, { replace: true });
    } catch (err) {
      // Le backend écrit "nom_du_champ : message" ; on garde seulement le message
      afficherErreur(err.message.replace(/^[\w.]+ : /, ''));
      setSending(false);
    }
  }

  const annulerVers = modeEdition ? `/recipes/${id}` : '/recipes';

  if (loading) return <p className="text-muted-foreground">Chargement...</p>;

  if (notFound) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/recipes">
            <ArrowLeft /> Retour aux recettes
          </Link>
        </Button>
        <EmptyState
          icon={SearchX}
          titre="Recette introuvable"
          texte="Cette recette n'existe pas ou tu n'en es pas l'auteur."
          action={
            <Button variant="brand" asChild>
              <Link to="/recipes">Voir mes recettes</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="space-y-2">
        <Button type="button" variant="ghost" size="sm" asChild>
          <Link to={annulerVers}>
            <ArrowLeft /> Annuler
          </Link>
        </Button>
        <h1 className="text-3xl font-extrabold tracking-tight">
          {modeEdition ? 'Modifier la recette' : 'Nouvelle recette'}
        </h1>
      </div>

      {error && (
        <Alert ref={alerteRef} variant="destructive">
          <AlertCircle />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Informations</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="title">Titre *</Label>
            <Input
              id="title"
              name="title"
              value={form.title}
              onChange={changerChamp}
              maxLength={100}
              aria-invalid={invalides.title || undefined}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              value={form.description}
              onChange={changerChamp}
              maxLength={500}
              rows={2}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="prep_time">Préparation (minutes)</Label>
              <Input id="prep_time" name="prep_time" type="number" min="0" value={form.prep_time} onChange={changerChamp} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="servings">Nombre de personnes</Label>
              <Input id="servings" name="servings" type="number" min="1" value={form.servings} onChange={changerChamp} />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="image_url">Lien de la photo</Label>
            <div className="flex items-start gap-3">
              <Input
                id="image_url"
                name="image_url"
                type="url"
                placeholder="https://..."
                value={form.image_url}
                onChange={changerChamp}
                maxLength={500}
              />
              {/* Aperçu : l'icône s'affiche si le lien est vide ou cassé */}
              <RecipeImage src={form.image_url.trim()} alt="Aperçu" className="size-16 shrink-0" />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="is_public"
              checked={form.is_public}
              onChange={changerChamp}
              className="size-4 cursor-pointer accent-brand"
            />
            Recette publique (visible par tous les utilisateurs)
          </label>
        </CardContent>
      </Card>

      {/* overflow-visible : sinon la liste de suggestions est coupée par le bord du bloc */}
      <Card className="overflow-visible">
        <CardHeader>
          <CardTitle>Ingrédients</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {lignes.length === 0 && <p className="text-sm text-muted-foreground">Aucun ingrédient pour l'instant.</p>}

          {lignes.map((l, i) => (
            <div key={l.key} className="grid grid-cols-[1fr_6rem_6rem_auto] items-center gap-2">
              <IngredientPicker
                id={`ingredient-${l.key}`}
                value={l.ingredient}
                onChange={(ing) => choisirIngredient(l, ing)}
                invalid={invalides[`ingredient-${l.key}`]}
              />
              <Input
                type="number"
                min="0"
                step="any"
                placeholder="Quantité"
                aria-label={`Quantité ligne ${i + 1}`}
                value={l.quantity}
                onChange={(e) => changerLigne(l.key, { quantity: e.target.value })}
                aria-invalid={invalides[`quantity-${l.key}`] || undefined}
              />
              <UniteInput
                placeholder="Unité"
                aria-label={`Unité ligne ${i + 1}`}
                value={l.unit}
                onChange={(e) => changerLigne(l.key, { unit: e.target.value })}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Retirer la ligne ${i + 1}`}
                onClick={() => setLignes((ls) => ls.filter((x) => x.key !== l.key))}
              >
                <Trash2 />
              </Button>
            </div>
          ))}

          <div>
            <Button type="button" variant="outline" size="sm" onClick={() => setLignes((ls) => [...ls, nouvelleLigne()])}>
              <Plus /> Ajouter un ingrédient
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <Label htmlFor="instructions" className="text-base">Préparation *</Label>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            id="instructions"
            name="instructions"
            value={form.instructions}
            onChange={changerChamp}
            maxLength={5000}
            rows={8}
            placeholder={'1. Première étape\n2. Deuxième étape'}
            aria-invalid={invalides.instructions || undefined}
          />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="lg" asChild>
          <Link to={annulerVers}>Annuler</Link>
        </Button>
        <Button type="submit" variant="brand" size="lg" disabled={sending}>
          {sending ? 'Enregistrement...' : modeEdition ? 'Enregistrer' : 'Créer la recette'}
        </Button>
      </div>
    </form>
  );
}
