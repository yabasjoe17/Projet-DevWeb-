import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Carrot,
  Clock,
  ListChecks,
  Plus,
  ShieldCheck,
  ShoppingBasket,
  Users,
} from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import RecipeImage from '../components/RecipeImage.jsx';
import ActiviteAdmin from '../components/ActiviteAdmin.jsx';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

// Filtres de la grille de recettes
const FILTRES = [
  { id: 'toutes', label: 'Toutes' },
  { id: 'miennes', label: 'Mes recettes' },
  { id: 'rapides', label: 'Moins de 30 min' },
];

// La recette du jour change chaque jour mais reste la même toute la journée
function recetteDuJour(recettes) {
  const avecPhoto = recettes.filter((r) => r.image_url);
  if (avecPhoto.length === 0) return null;
  const jour = Math.floor(Date.now() / 86_400_000);
  return avecPhoto[jour % avecPhoto.length];
}

function Hero({ recette }) {
  return (
    <Link
      to={`/recipes/${recette.id}`}
      className="group relative block h-72 overflow-hidden rounded-[28px] bg-muted sm:h-96"
    >
      <RecipeImage
        src={recette.image_url}
        alt=""
        className="absolute inset-0 size-full rounded-none transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/30 to-transparent" />
      <div className="relative flex h-full max-w-lg flex-col justify-end gap-3 p-6 text-white sm:p-10">
        <span className="w-fit rounded-full bg-brand px-3 py-1 text-xs font-bold tracking-wide text-brand-foreground uppercase">
          Recette du jour
        </span>
        <h2 className="text-3xl leading-tight font-extrabold sm:text-5xl">{recette.title}</h2>
        <div className="flex flex-wrap gap-4 text-sm text-white/85">
          {recette.prep_time != null && (
            <span className="flex items-center gap-1.5">
              <Clock className="size-4" /> {recette.prep_time} min
            </span>
          )}
          {recette.servings != null && (
            <span className="flex items-center gap-1.5">
              <Users className="size-4" /> {recette.servings} pers.
            </span>
          )}
          {recette.author && <span>par {recette.author}</span>}
        </div>
        <span className="mt-1 flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-black transition-colors group-hover:bg-white/90">
          Voir la recette <ArrowRight className="size-4" />
        </span>
      </div>
    </Link>
  );
}

function CarteRecette({ recette, estAMoi }) {
  return (
    <Link to={`/recipes/${recette.id}`} className="group block space-y-3">
      <div className="relative overflow-hidden rounded-[22px]">
        <RecipeImage
          src={recette.image_url}
          alt=""
          className="h-52 w-full rounded-none transition-transform duration-500 group-hover:scale-105"
        />
        {recette.prep_time != null && (
          <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-black shadow-sm">
            <Clock className="size-3.5" /> {recette.prep_time} min
          </span>
        )}
        {!recette.is_public && (
          <span className="absolute top-3 right-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-semibold text-white">
            Privée
          </span>
        )}
      </div>
      <div>
        <h3 className="leading-snug font-bold group-hover:underline">{recette.title}</h3>
        <p className="text-sm text-muted-foreground">{estAMoi ? 'Ma recette' : `par ${recette.author}`}</p>
      </div>
    </Link>
  );
}

// Bloc compteur (Mes recettes, listes, ingrédients…)
function Compteur({ to, icon: Icon, valeur, label, accent }) {
  return (
    <Link
      to={to}
      className={cn(
        'group flex flex-col justify-between gap-6 rounded-[22px] p-6 transition-colors',
        accent ? 'bg-brand text-brand-foreground hover:bg-brand/90' : 'bg-muted hover:bg-muted/70'
      )}
    >
      <div className="flex items-center justify-between">
        <Icon className="size-5 opacity-80" />
        <ArrowRight className="size-4 opacity-0 transition-opacity group-hover:opacity-80" />
      </div>
      <div>
        <p className="text-4xl font-extrabold tracking-tight">{valeur ?? '—'}</p>
        <p className={cn('text-sm font-medium', accent ? 'text-brand-foreground/85' : 'text-muted-foreground')}>
          {label}
        </p>
      </div>
    </Link>
  );
}

export default function Accueil() {
  const { user } = useAuth();
  const estAdmin = user.role === 'admin';

  const [mesRecettes, setMesRecettes] = useState([]);
  const [publiques, setPubliques] = useState([]);
  const [listes, setListes] = useState([]);
  const [nbIngredients, setNbIngredients] = useState(null);
  const [stats, setStats] = useState(null);
  const [filtre, setFiltre] = useState('toutes');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    const appels = [
      apiFetch('/recipes?scope=mine'),
      apiFetch('/recipes?scope=public'),
      apiFetch('/lists'),
      apiFetch('/ingredients?limit=1'),
      // Les chiffres du site entier : seulement pour un admin (403 sinon)
      estAdmin ? apiFetch('/admin/stats') : Promise.resolve(null),
    ];
    Promise.all(appels)
      .then(([mine, pub, lists, ingr, st]) => {
        if (ignore) return;
        setMesRecettes(mine.data);
        setPubliques(pub.data);
        setListes(lists.lists);
        setNbIngredients(ingr.total);
        setStats(st);
      })
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [estAdmin]);

  // Admin : les chiffres « en direct » se mettent à jour toutes les 30 secondes
  useEffect(() => {
    if (!estAdmin) return;
    const timer = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      apiFetch('/admin/stats')
        .then(setStats)
        .catch(() => {});
    }, 30_000);
    return () => clearInterval(timer);
  }, [estAdmin]);

  // Mes recettes + les recettes publiques des autres, sans doublon
  const toutes = [...mesRecettes, ...publiques.filter((p) => !mesRecettes.some((m) => m.id === p.id))];
  const duJour = recetteDuJour(publiques.length > 0 ? publiques : toutes);

  let grille = toutes;
  if (filtre === 'miennes') grille = mesRecettes;
  if (filtre === 'rapides') grille = toutes.filter((r) => r.prep_time != null && r.prep_time < 30);
  grille = grille.slice(0, 8);

  const articlesARacheter = listes.reduce((total, l) => total + (l.items_count ?? 0), 0);

  return (
    <div className="space-y-12">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-brand">{estAdmin ? 'Espace administrateur' : 'Ma Cuisine'}</p>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Bonjour {user.username} 👋
          </h1>
          <p className="mt-1 text-muted-foreground">
            {estAdmin ? 'Voici ce qui se passe sur le site aujourd’hui.' : 'Qu’est-ce qu’on cuisine aujourd’hui ?'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {estAdmin && (
            <Button variant="outline" size="lg" asChild>
              <Link to="/admin">
                <ShieldCheck /> Administration
              </Link>
            </Button>
          )}
          <Button variant="brand" size="lg" asChild>
            <Link to="/recipes/new">
              <Plus /> Nouvelle recette
            </Link>
          </Button>
        </div>
      </section>

      {error && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading ? (
        <p className="text-muted-foreground">Chargement...</p>
      ) : (
        <>
          {/* Admin : les chiffres du site en premier */}
          {estAdmin && stats && (
            <section className="space-y-4">
              <h2 className="text-xl font-extrabold tracking-tight">Le site en chiffres</h2>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <Compteur to="/admin" icon={Users} valeur={stats.users} label="Utilisateurs" accent />
                <Compteur to="/recipes?scope=all" icon={BookOpen} valeur={stats.recipes} label="Recettes au total" />
                <Compteur to="/ingredients" icon={Carrot} valeur={stats.ingredients} label="Ingrédients" />
                <Compteur to="/lists" icon={ListChecks} valeur={stats.lists} label="Listes de courses" />
              </div>
            </section>
          )}

          {estAdmin && stats?.activity && (
            <ActiviteAdmin activity={stats.activity} totalRecettes={stats.recipes} moi={user.id} />
          )}

          {duJour && <Hero recette={duJour} />}

          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-extrabold tracking-tight">Recettes</h2>
              <div className="flex flex-wrap gap-2">
                {FILTRES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFiltre(f.id)}
                    aria-pressed={filtre === f.id}
                    className={cn(
                      'rounded-full border-[1.5px] px-4 py-1.5 text-sm font-semibold transition-colors',
                      filtre === f.id
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-border hover:border-foreground/40'
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {grille.length === 0 ? (
              <div className="rounded-[22px] border border-dashed p-10 text-center text-muted-foreground">
                {filtre === 'miennes' ? (
                  <>
                    Tu n’as pas encore de recette.{' '}
                    <Link to="/recipes/new" className="font-semibold text-brand hover:underline">
                      Crée la première
                    </Link>
                  </>
                ) : (
                  'Aucune recette ici pour le moment.'
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
                {grille.map((r) => (
                  <CarteRecette key={r.id} recette={r} estAMoi={r.user_id === user.id} />
                ))}
              </div>
            )}

            <Link
              to="/recipes"
              className="inline-flex items-center gap-1.5 text-sm font-bold hover:underline"
            >
              Voir toutes les recettes <ArrowRight className="size-4" />
            </Link>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-extrabold tracking-tight">Ma cuisine</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Compteur to="/recipes" icon={BookOpen} valeur={mesRecettes.length} label="Mes recettes" />
              <Compteur
                to="/lists"
                icon={ShoppingBasket}
                valeur={listes.length}
                label={`Liste${listes.length > 1 ? 's' : ''} de courses · ${articlesARacheter} article${articlesARacheter > 1 ? 's' : ''}`}
              />
              <Compteur to="/ingredients" icon={Carrot} valeur={nbIngredients} label="Ingrédients dans le catalogue" />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
