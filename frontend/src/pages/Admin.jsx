import { useEffect, useState } from 'react';
import { AlertCircle, BookOpen, Carrot, ListChecks, Users } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import DataTable from '../components/DataTable.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import ActiviteAdmin from '../components/ActiviteAdmin.jsx';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import { majuscule } from '@/lib/format';
import { useTitre } from '@/lib/useTitre';

const CARTES = [
  { key: 'users', label: 'Utilisateurs', icon: Users },
  { key: 'recipes', label: 'Recettes', icon: BookOpen },
  { key: 'ingredients', label: 'Ingrédients', icon: Carrot },
  { key: 'lists', label: 'Listes de courses', icon: ListChecks },
];

// Rôles affichés en français
const ROLES = [
  { value: 'user', label: 'Utilisateur' },
  { value: 'admin', label: 'Admin' },
];

function formatDate(date) {
  return new Date(date.replace(' ', 'T')).toLocaleDateString('fr-FR');
}

export default function Admin() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  useTitre('Administration');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [aSupprimer, setASupprimer] = useState(null);
  const [deleting, setDeleting] = useState(false);

  function chargerStats() {
    apiFetch('/admin/stats')
      .then(setStats)
      .catch((err) => setError(err.message));
  }

  // Les chiffres « en direct » se mettent à jour toutes les 30 secondes
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      apiFetch('/admin/stats')
        .then(setStats)
        .catch(() => {});
    }, 30_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    chargerStats();
    apiFetch('/admin/users')
      .then((data) => setUsers(data.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function changerRole(cible, role) {
    setError('');
    try {
      const data = await apiFetch(`/admin/users/${cible.id}/role`, { method: 'PATCH', body: { role } });
      setUsers((liste) => liste.map((u) => (u.id === cible.id ? data.user : u)));
      chargerStats();
    } catch (err) {
      setError(err.message);
    }
  }

  async function confirmerSuppression() {
    setDeleting(true);
    setError('');
    try {
      await apiFetch(`/admin/users/${aSupprimer.id}`, { method: 'DELETE' });
      setUsers((liste) => liste.filter((u) => u.id !== aSupprimer.id));
      chargerStats();
    } catch (err) {
      setError(err.message);
    }
    setASupprimer(null);
    setDeleting(false);
  }

  const columns = [
    {
      key: 'username',
      label: 'Pseudo',
      render: (u) => (
        <span className="font-medium">
          {majuscule(u.username)} {u.id === user.id && <Badge variant="outline">toi</Badge>}
        </span>
      ),
    },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Rôle',
      render: (u) =>
        u.id === user.id ? (
          <Badge variant="secondary">{ROLES.find((r) => r.value === u.role)?.label}</Badge>
        ) : (
          // Interrupteur en pilules : Utilisateur / Admin
          <div role="radiogroup" aria-label={`Rôle de ${majuscule(u.username)}`} className="inline-flex rounded-full bg-muted p-0.5">
            {ROLES.map((r) => (
              <button
                key={r.value}
                type="button"
                role="radio"
                aria-checked={u.role === r.value}
                onClick={() => u.role !== r.value && changerRole(u, r.value)}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                  u.role === r.value
                    ? r.value === 'admin'
                      ? 'bg-brand text-brand-foreground shadow-sm'
                      : 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
        ),
    },
    { key: 'created_at', label: 'Inscrit le', render: (u) => formatDate(u.created_at) },
  ];

  function renderActions(u) {
    if (u.id === user.id) return null;
    return (
      <Button variant="destructive" size="sm" onClick={() => setASupprimer(u)}>
        Supprimer
      </Button>
    );
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Administration</h1>
        <p className="mt-1 text-muted-foreground">Ce qui se passe sur Ma Cuisine, et la gestion des comptes.</p>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold tracking-tight">Le site en chiffres</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {CARTES.map(({ key, label, icon: Icon }, i) => (
            <div
              key={key}
              className={cn(
                'flex flex-col justify-between gap-6 rounded-[22px] p-6',
                i === 0 ? 'bg-brand text-brand-foreground' : 'bg-muted'
              )}
            >
              <Icon className="size-5 opacity-80" />
              <div>
                <p className="text-4xl font-extrabold tracking-tight" data-stat={key}>
                  {stats ? stats[key] : '…'}
                </p>
                <p className={cn('text-sm font-medium', i === 0 ? 'text-brand-foreground/85' : 'text-muted-foreground')}>
                  {label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {stats?.activity && <ActiviteAdmin activity={stats.activity} totalRecettes={stats.recipes} moi={user.id} />}

      {error && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold tracking-tight">Utilisateurs</h2>
        <DataTable
          columns={columns}
          data={users}
          renderActions={renderActions}
          emptyMessage={loading ? 'Chargement...' : 'Aucun utilisateur'}
        />
      </section>

      <ConfirmModal
        open={aSupprimer !== null}
        title="Supprimer ce compte ?"
        message={`Le compte « ${majuscule(aSupprimer?.username)} » sera supprimé, avec ses recettes et ses listes de courses.`}
        confirmLabel="Supprimer le compte"
        onConfirm={confirmerSuppression}
        onCancel={() => setASupprimer(null)}
        loading={deleting}
      />
    </div>
  );
}