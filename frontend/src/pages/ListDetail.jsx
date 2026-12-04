import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import IngredientPicker from '../components/IngredientPicker.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import UniteInput from '../components/UniteInput.jsx';
import { formatUnite, majuscule } from '@/lib/format';
import { useTitre } from '@/lib/useTitre';
import EmptyState from '../components/EmptyState.jsx';
import { SearchX, ShoppingBasket } from 'lucide-react';

// Page « Détail d'une liste » : articles cochables, ajout depuis le catalogue, suppression.
// Si la liste n'existe pas ou n'est pas à nous, l'API répond 404 -> « Liste introuvable ».
export default function ListDetail() {
  const { id } = useParams();

  const [list, setList] = useState(null);
  useTitre(list ? majuscule(list.name) : 'Liste de courses');
  const [reload, setReload] = useState(0);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');

  // Formulaire d'ajout d'un article
  const [ingredient, setIngredient] = useState(null); // { id, name, default_unit }
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('');
  const [adding, setAdding] = useState(false);
  const [formError, setFormError] = useState('');

  // Chargement de la liste et de ses articles
  useEffect(() => {
    let ignore = false;
    apiFetch(`/lists/${id}`)
      .then((data) => !ignore && setList(data.list))
      .catch((err) => {
        if (ignore) return;
        if (err.status === 404) setNotFound(true);
        else setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [id, reload]);

  async function handleAdd(e) {
    e.preventDefault();
    setFormError('');
    if (!ingredient) {
      setFormError('Choisis un ingrédient dans le catalogue');
      return;
    }
    setAdding(true);
    try {
      await apiFetch(`/lists/${id}/items`, {
        method: 'POST',
        body: { ingredient_id: ingredient.id, quantity: Number(quantity), unit: unit.trim() || undefined },
      });
      // On vide le formulaire pour ajouter l'article suivant
      setIngredient(null);
      setQuantity('');
      setUnit('');
      setReload((n) => n + 1);
    } catch (err) {
      setFormError(err.message); // ex : 409 « Cet ingrédient est déjà dans la liste »
    }
    setAdding(false);
  }

  // Cocher / décocher un article
  async function toggle(item) {
    setError('');
    try {
      await apiFetch(`/lists/${id}/items/${item.id}`, {
        method: 'PATCH',
        body: { is_checked: !item.is_checked },
      });
      setReload((n) => n + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeItem(item) {
    setError('');
    try {
      await apiFetch(`/lists/${id}/items/${item.id}`, { method: 'DELETE' });
      setReload((n) => n + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  const retour = (
    <Button variant="ghost" size="sm" asChild>
      <Link to="/lists">
        <ArrowLeft /> Mes listes
      </Link>
    </Button>
  );

  if (notFound) {
    return (
      <div className="space-y-4">
        {retour}
        <EmptyState
          icon={SearchX}
          titre="Liste introuvable"
          texte="Cette liste n'existe pas ou ne t'appartient pas."
          action={
            <Button variant="brand" asChild>
              <Link to="/lists">Voir mes listes</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (!list) {
    return error ? (
      <Alert variant="destructive">
        <AlertCircle />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    ) : (
      <p className="text-muted-foreground">Chargement...</p>
    );
  }

  const nbCoches = list.items.filter((i) => i.is_checked).length;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        {retour}
        <h1 className="text-3xl font-extrabold tracking-tight">{majuscule(list.name)}</h1>
        <p className="text-muted-foreground">
          {list.items.length === 0
            ? 'Aucun article pour le moment.'
            : `${nbCoches} / ${list.items.length} article${list.items.length > 1 ? 's' : ''} dans le panier`}
        </p>
      </div>

      {/* overflow-visible : sinon la carte coupe la liste déroulante des ingrédients */}
      <Card className="overflow-visible">
        <CardHeader>
          <CardTitle>Ajouter un article</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="grid flex-1 gap-2">
              <Label htmlFor="item-ingredient">Ingrédient</Label>
              <IngredientPicker id="item-ingredient" value={ingredient} onChange={setIngredient} />
            </div>
            <div className="grid gap-2 sm:w-28">
              <Label htmlFor="item-quantity">Quantité</Label>
              <Input
                id="item-quantity"
                type="number"
                min="0"
                step="any"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2 sm:w-40">
              <Label htmlFor="item-unit">Unité</Label>
              <UniteInput
                id="item-unit"
                placeholder={formatUnite(ingredient?.default_unit, 2) || 'grammes, pièces...'}
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              />
            </div>
            <Button type="submit" variant="brand" disabled={adding}>
              <Plus /> {adding ? 'Ajout...' : 'Ajouter'}
            </Button>
          </form>
          {formError && (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {list.items.length === 0 && (
        <EmptyState
          icon={ShoppingBasket}
          titre="Cette liste est vide"
          texte="Ajoute ton premier article avec le formulaire au-dessus."
        />
      )}

      {list.items.length > 0 && (
        <ul className="divide-y rounded-[22px] border">
          {list.items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 px-4 py-3">
              <input
                type="checkbox"
                className="size-5 shrink-0 cursor-pointer accent-brand"
                checked={item.is_checked}
                onChange={() => toggle(item)}
                aria-label={`Cocher ${majuscule(item.ingredient_name)}`}
              />
              <span className={cn('flex-1', item.is_checked && 'text-muted-foreground line-through')}>
                {majuscule(item.ingredient_name)}
              </span>
              <span className={cn('text-sm', item.is_checked ? 'text-muted-foreground' : '')}>
                {item.quantity.toLocaleString('fr-FR')} {formatUnite(item.unit, item.quantity)}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeItem(item)}
                aria-label={`Retirer ${majuscule(item.ingredient_name)}`}
              >
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
