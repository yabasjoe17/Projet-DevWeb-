import { AlertDialog } from 'radix-ui';
import { Button } from '@/components/ui/button';

// Fenêtre « Êtes-vous sûr ? » réutilisée pour toutes les suppressions.
// Radix gère l'accessibilité : focus piégé dans la fenêtre, Échap = Annuler.
//
// Exemple d'utilisation dans une page :
//   const [aSupprimer, setASupprimer] = useState(null);
//   <ConfirmModal
//     open={aSupprimer !== null}
//     message={`Supprimer « ${aSupprimer?.name} » ?`}
//     onConfirm={async () => { await apiFetch(`/ingredients/${aSupprimer.id}`, { method: 'DELETE' }); setASupprimer(null); }}
//     onCancel={() => setASupprimer(null)}
//   />
export default function ConfirmModal({
  open,
  message,
  onConfirm,
  onCancel,
  title = 'Êtes-vous sûr ?',
  confirmLabel = 'Supprimer',
  loading = false, // true pendant l'appel à l'API : boutons désactivés (pas de double clic)
}) {
  // Appelé par Radix quand on clique sur Annuler, sur le fond grisé ou qu'on appuie sur Échap
  function handleOpenChange(ouvert) {
    if (!ouvert && !loading) onCancel();
  }

  return (
    <AlertDialog.Root open={open} onOpenChange={handleOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/40 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-background p-6 shadow-lg ring-1 ring-foreground/10 sm:max-w-md data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
          <AlertDialog.Title className="text-lg font-semibold">{title}</AlertDialog.Title>
          <AlertDialog.Description className="text-sm text-muted-foreground">
            {message}
          </AlertDialog.Description>
          <div className="flex justify-end gap-2">
            <AlertDialog.Cancel asChild>
              <Button variant="outline" disabled={loading}>Annuler</Button>
            </AlertDialog.Cancel>
            {/* Pas AlertDialog.Action : elle fermerait la fenêtre et appellerait aussi onCancel */}
            <Button variant="destructive" onClick={onConfirm} disabled={loading}>
              {loading ? 'Suppression...' : confirmLabel}
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}