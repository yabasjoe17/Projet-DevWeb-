import { Link } from 'react-router-dom';
import { ChefHat, Clock, Globe, ShoppingCart, Sparkles, TrendingUp, UserPlus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { majuscule } from '@/lib/format';

// « il y a 5 min », « il y a 2 j »... (les dates de SQLite sont en UTC)
function ilYa(dateSql) {
  const date = new Date(dateSql.replace(' ', 'T') + 'Z');
  const minutes = Math.max(0, Math.round((Date.now() - date) / 60000));
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const heures = Math.round(minutes / 60);
  if (heures < 24) return `il y a ${heures} h`;
  return `il y a ${Math.round(heures / 24)} j`;
}

function Pastille({ nom, className }) {
  return (
    <span
      title={nom}
      className={cn(
        'flex size-9 items-center justify-center rounded-full border-2 border-background text-sm font-bold',
        className
      )}
    >
      {nom[0]?.toUpperCase()}
    </span>
  );
}

// Petite tuile d'info : icône, gros chiffre, légende
function Info({ icon: Icon, titre, valeur, detail }) {
  return (
    <div className="flex items-start gap-3 rounded-[22px] bg-muted p-5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-background">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-muted-foreground">{titre}</p>
        <p className="truncate text-lg font-extrabold tracking-tight">{valeur}</p>
        {detail && <p className="text-xs text-muted-foreground">{detail}</p>}
      </div>
    </div>
  );
}

// Bloc « En direct » de l'accueil admin
export default function ActiviteAdmin({ activity, totalRecettes, moi }) {
  const a = activity;
  const nbEnLigne = a.online.length;
  const pctPublic = totalRecettes > 0 ? Math.round((a.publicRecipes / totalRecettes) * 100) : null;
  const pctCoches = a.itemsTotal > 0 ? Math.round((a.itemsChecked / a.itemsTotal) * 100) : null;

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-extrabold tracking-tight">En direct</h2>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Qui est sur le site */}
        <div className="flex min-w-0 flex-col justify-between gap-6 rounded-[22px] bg-foreground p-6 text-background">
          <div className="flex items-center gap-2 text-sm font-semibold text-background/70">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2.5 rounded-full bg-emerald-400" />
            </span>
            Sur le site en ce moment
          </div>
          <div>
            <p className="text-5xl font-extrabold tracking-tight">{nbEnLigne}</p>
            <p className="text-sm text-background/70">
              personne{nbEnLigne > 1 ? 's' : ''} en ligne
            </p>
          </div>
          <div className="flex items-center">
            <div className="flex -space-x-2">
              {a.online.slice(0, 6).map((u) => (
                <Pastille
                  key={u.id}
                  nom={u.username}
                  className={cn(
                    'border-foreground',
                    u.id === moi ? 'bg-brand text-brand-foreground' : 'bg-background text-foreground'
                  )}
                />
              ))}
            </div>
            <p className="ml-3 truncate text-sm text-background/70">
              {a.online.map((u) => (u.id === moi ? 'toi' : majuscule(u.username))).join(', ')}
            </p>
          </div>
        </div>

        {/* Dernières inscriptions et recettes */}
        <div className="min-w-0 space-y-3 rounded-[22px] border p-6 lg:col-span-2">
          <p className="text-sm font-semibold text-muted-foreground">Dernières nouveautés</p>
          <ul className="divide-y">
            {a.latestRecipes.map((r) => (
              <li key={`r${r.id}`} className="flex items-center gap-3 py-2.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                  <ChefHat className="size-4" />
                </span>
                <p className="min-w-0 flex-1 truncate text-sm">
                  <span className="font-bold">{majuscule(r.author)}</span> a publié{' '}
                  <Link to={`/recipes/${r.id}`} className="font-semibold hover:underline">
                    {majuscule(r.title)}
                  </Link>
                  {!r.is_public && <span className="text-muted-foreground"> (privée)</span>}
                </p>
                <span className="shrink-0 text-xs text-muted-foreground">{ilYa(r.created_at)}</span>
              </li>
            ))}
            {a.latestUsers.map((u) => (
              <li key={`u${u.id}`} className="flex items-center gap-3 py-2.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
                  <UserPlus className="size-4" />
                </span>
                <p className="min-w-0 flex-1 truncate text-sm">
                  <span className="font-bold">{majuscule(u.username)}</span> a rejoint Ma Cuisine
                </p>
                <span className="shrink-0 text-xs text-muted-foreground">{ilYa(u.created_at)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Info
          icon={TrendingUp}
          titre="Cette semaine"
          valeur={`+${a.newRecipesWeek} recette${a.newRecipesWeek > 1 ? 's' : ''}`}
          detail={`+${a.newUsersWeek} inscrit${a.newUsersWeek > 1 ? 's' : ''}`}
        />
        <Info
          icon={ChefHat}
          titre="Chef le plus actif"
          valeur={a.topCook ? majuscule(a.topCook.username) : '—'}
          detail={a.topCook && `${a.topCook.recipes} recette${a.topCook.recipes > 1 ? 's' : ''}`}
        />
        <Info
          icon={Sparkles}
          titre="Ingrédient star"
          valeur={a.topIngredient ? majuscule(a.topIngredient.name) : '—'}
          detail={a.topIngredient && `dans ${a.topIngredient.recipes} recette${a.topIngredient.recipes > 1 ? 's' : ''}`}
        />
        <Info
          icon={Globe}
          titre="Recettes publiques"
          valeur={pctPublic != null ? `${pctPublic} %` : '—'}
          detail={`${a.publicRecipes} sur ${totalRecettes}`}
        />
        <Info
          icon={Clock}
          titre="Temps de préparation moyen"
          valeur={a.avgPrepTime != null ? `${a.avgPrepTime} min` : '—'}
        />
        <Info
          icon={ShoppingCart}
          titre="Courses cochées"
          valeur={pctCoches != null ? `${pctCoches} %` : '—'}
          detail={`${a.itemsChecked} article${a.itemsChecked > 1 ? 's' : ''} sur ${a.itemsTotal}`}
        />
      </div>
    </section>
  );
}
