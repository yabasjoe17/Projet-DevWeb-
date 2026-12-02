import { useEffect, useId, useState } from 'react';
import { Plus } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

// Champ pour choisir un ingrédient du catalogue : on tape quelques lettres,
// la liste se remplit depuis l'API (/ingredients?search=...).
// Si l'ingrédient n'existe pas encore, on peut le créer directement d'ici.
//
// Props :
//   value    : l'ingrédient choisi { id, name, default_unit } ou null
//   onChange : appelé avec le nouvel ingrédient choisi
//   invalid  : true pour encadrer le champ en rouge
export default function IngredientPicker({ value, onChange, invalid, id }) {
  const listId = useId();
  const [text, setText] = useState(value?.name ?? '');
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState([]);
  const [active, setActive] = useState(0);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  // Si l'ingrédient choisi change depuis le parent (ex : chargement d'une recette)
  useEffect(() => {
    setText(value?.name ?? '');
  }, [value?.id, value?.name]);

  // Recherche dans l'API, 250 ms après la dernière frappe
  useEffect(() => {
    if (!open) return;
    let ignore = false;
    const timer = setTimeout(() => {
      apiFetch(`/ingredients?limit=8&search=${encodeURIComponent(text.trim())}`)
        .then((data) => {
          if (ignore) return;
          setOptions(data.data);
          setActive(0);
        })
        .catch((err) => !ignore && setError(err.message));
    }, 250);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [text, open]);

  const saisie = text.trim();
  // On propose de créer l'ingrédient seulement s'il n'est pas déjà dans la liste
  const peutCreer =
    saisie.length > 0 && !options.some((o) => o.name.toLowerCase() === saisie.toLowerCase());
  // La dernière "option" de la liste est le bouton Créer
  const nbChoix = options.length + (peutCreer ? 1 : 0);

  function choisir(ingredient) {
    onChange(ingredient);
    setText(ingredient.name);
    setOpen(false);
    setError('');
  }

  async function creer() {
    setCreating(true);
    setError('');
    try {
      const data = await apiFetch('/ingredients', { method: 'POST', body: { name: saisie } });
      choisir(data.ingredient);
    } catch (err) {
      setError(err.message);
    }
    setCreating(false);
  }

  function valider(index) {
    if (index < options.length) choisir(options[index]);
    else if (peutCreer) creer();
  }

  function handleKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, nbChoix - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter' && open && nbChoix > 0) {
      e.preventDefault(); // sinon Entrée enverrait tout le formulaire
      valider(active);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  // En quittant le champ sans choisir, on remet le nom de l'ingrédient choisi
  function handleBlur() {
    setOpen(false);
    setText(value?.name ?? '');
  }

  return (
    <div className="relative">
      <Input
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-invalid={invalid || undefined}
        autoComplete="off"
        placeholder="Chercher un ingrédient..."
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
      />

      {open && (nbChoix > 0 || error) && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-lg border bg-popover p-1 text-sm shadow-md"
        >
          {options.map((o, i) => (
            <li
              key={o.id}
              role="option"
              aria-selected={i === active}
              // onMouseDown et pas onClick : il passe avant le onBlur du champ
              onMouseDown={(e) => {
                e.preventDefault();
                choisir(o);
              }}
              onMouseEnter={() => setActive(i)}
              className={cn(
                'flex cursor-pointer justify-between rounded-md px-2 py-1.5',
                i === active && 'bg-accent text-accent-foreground'
              )}
            >
              <span>{o.name}</span>
              {o.default_unit && <span className="text-muted-foreground">{o.default_unit}</span>}
            </li>
          ))}
          {peutCreer && (
            <li
              role="option"
              aria-selected={active === options.length}
              onMouseDown={(e) => {
                e.preventDefault();
                if (!creating) creer();
              }}
              onMouseEnter={() => setActive(options.length)}
              className={cn(
                'flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5',
                active === options.length && 'bg-accent text-accent-foreground'
              )}
            >
              <Plus className="size-4" />
              {creating ? 'Création...' : `Créer « ${saisie} »`}
            </li>
          )}
          {error && <li className="px-2 py-1.5 text-destructive">{error}</li>}
        </ul>
      )}
    </div>
  );
}
