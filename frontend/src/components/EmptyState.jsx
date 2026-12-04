import { cn } from '@/lib/utils';

// Message quand il n'y a rien à afficher (liste vide, page introuvable...)
// icon : icône lucide ; action : bouton facultatif
export default function EmptyState({ icon: Icon, titre, texte, action, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 rounded-[22px] border border-dashed px-6 py-14 text-center',
        className
      )}
    >
      {Icon && (
        <span className="flex size-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <Icon className="size-6" />
        </span>
      )}
      <div className="space-y-1">
        <p className="text-lg font-extrabold tracking-tight">{titre}</p>
        {texte && <p className="max-w-sm text-sm text-muted-foreground">{texte}</p>}
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
