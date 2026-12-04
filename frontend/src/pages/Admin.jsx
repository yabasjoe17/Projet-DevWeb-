import { useEffect, useState } from 'react';
import { AlertCircle, BookOpen, Carrot, ListChecks, Users } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import DataTable from '../components/DataTable.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const CARTES = [
  { key: 'users', label: 'Utilisateurs', icon: Users },
  { key: 'recipes', label: 'Recettes', icon: BookOpen },
  { key: 'ingredients', label: 'Ingrédients', icon: Carrot },
  { key: 'lists', label: 'Listes de courses', icon: ListChecks },
];

function formatDate(date) {
  return new Date(date.replace(' ', 'T')).toLocaleDateString('fr-FR');
}

export default function Admin() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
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
          {u.username} {u.id === user.id && <Badge variant="outline">vous</Badge>}
        </span>
      ),
    },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Rôle',
      render: (u) =>
        u.id === user.id ? (
          <Badge variant="secondary">{u.role}</Badge>
        ) : (
          <select
            aria-label={`Rôle de ${u.username}`}
            value={u.role}
            onChange={(e) => changerRole(u, e.target.value)}
            className="h-8 rounded-md border bg-background px-2 text-sm"
          >
            <option value="user">user</option>
            <option value="admin">admin</option>
          </select>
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
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Administration</h1>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {CARTES.map(({ key, label, icon: Icon }) => (
          <Card key={key}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
              <Icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-extrabold tracking-tight" data-stat={key}>{stats ? stats[key] : '…'}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Utilisateurs</h2>
        <DataTable
          columns={columns}
          data={users}
          renderActions={renderActions}
          emptyMessage={loading ? 'Chargement...' : 'Aucun utilisateur'}
        />
      </div>

      <ConfirmModal
        open={aSupprimer !== null}
        title="Supprimer ce compte ?"
        message={`Le compte « ${aSupprimer?.username} » sera supprimé, avec ses recettes et ses listes de courses.`}
        confirmLabel="Supprimer le compte"
        onConfirm={confirmerSuppression}
        onCancel={() => setASupprimer(null)}
        loading={deleting}
      />
    </div>
  );
}