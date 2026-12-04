import { Link } from 'react-router-dom';
import { Clock, Users } from 'lucide-react';
import RecipeImage from './RecipeImage.jsx';
import { majuscule } from '@/lib/format';

// Carte photo d'une recette (accueil et page Recettes)
// actions : boutons affichés sous la carte (Modifier, Supprimer...), facultatif
export default function RecipeCard({ recette, estAMoi, actions }) {
  return (
    <div className="space-y-3">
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
          <h3 className="leading-snug font-bold group-hover:underline">{majuscule(recette.title)}</h3>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{estAMoi ? 'Ma recette' : `par ${majuscule(recette.author)}`}</span>
            {recette.servings != null && (
              <span className="flex items-center gap-1">
                · <Users className="size-3.5" /> {recette.servings}
              </span>
            )}
          </p>
        </div>
      </Link>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}
