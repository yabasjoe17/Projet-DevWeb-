import { useState } from 'react';
import { CookingPot } from 'lucide-react';
import { cn } from '@/lib/utils';

// Photo d'une recette. S'il n'y a pas d'image, ou si le lien est cassé,
// on affiche une icône à la place pour ne pas laisser un trou dans la page.
// className donne la taille : ex. "size-10" (miniature) ou "h-72 w-full" (grande photo)
// placeholder={false} : on n'affiche rien du tout au lieu de l'icône (grande photo)
export default function RecipeImage({ src, alt, className, placeholder = true }) {
  // On retient le lien qui a échoué : si src change, on réessaie avec le nouveau
  const [lienCasse, setLienCasse] = useState(null);

  // Mêmes liens acceptés que le backend : http(s)://... ou /images/...
  // (l'aperçu du formulaire reçoit ce que l'utilisateur tape, valide ou non)
  const lienValide = /^https?:\/\/\S+$/i.test(src ?? '') || /^\/(?!\/)\S*$/.test(src ?? '');

  if (!lienValide || lienCasse === src) {
    if (!placeholder) return null;
    return (
      <div className={cn('flex items-center justify-center rounded-md bg-muted text-muted-foreground', className)}>
        <CookingPot className="size-1/3 max-h-12 max-w-12" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setLienCasse(src)}
      className={cn('rounded-md object-cover', className)}
    />
  );
}
