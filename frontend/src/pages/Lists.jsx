import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Plus } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import DataTable from '../components/DataTable.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { majuscule } from '@/lib/format';

// Page « Mes listes » : les listes de courses de l'utilisateur connecté.
// L'API ne renvoie que ses propres listes (GET /api/lists).
export default function Lists() {
  const navigate = useNavigate();

  const [lists, setLists] = useState([]);
  const [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [adding, setAdding] = useState(false);
  const [formError, setFormError] = useState('');

  const [aSupprimer, setASupprimer] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Chargement des listes (et rechargement après une suppression)
  useEffect(() => {
    let ignore = false; // évite de mettre à jour une page qu'on a déjà quittée
    setLoading(true);
    apiFetch('/lists')
      .then((data) => !ignore && setLists(data.lists))
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [reload]);

  // Création d'une liste, puis on ouvre directement son détail
  async function handleAdd(e) {
    e.preventDefault();
    setFormError('');
    setAdding(true);
    try {
      const data = await apiFetch('/lists', { method: 'POST', body: { name } });
      navigate(`/lists/${data.list.id}`);
    } catch (err) {
      setFormError(err.message);
      setAdding(false);
    }
  }

  async function confirmerSuppression() {
    setDeleting(true);
    setError('');
    try {
      await apiFetch(`/lists/${aSupprimer.id}`, { method: 'DELETE' });
      setReload((n) => n + 1);
    } catch (err) {
      setError(err.message);
    }
    setASupprimer(null);
    setDeleting(false);
  }

  const columns = [
    {
      key: 'name',
      label: 'Nom',
      render: (l) => (
        <Link to={`/lists/${l.id}`} className="font-medium hover:underline">
          {majuscule(l.name)}
        </Link>
      ),
    },
    {
      key: 'items_count',
      label: 'Articles',
      render: (l) => `${l.items_count} article${l.items_count > 1 ? 's' : ''}`,
    },
    {
      key: 'created_at',
      label: 'Créée le',
      // created_at vient de SQLite en UTC : "2026-12-04 13:00:00"
      render: (l) => new Date(l.created_at.replace(' ', 'T') + 'Z').toLocaleDateString('fr-FR'),
    },
  ];

  function renderActions(l) {
    return (
      <>
        <Button variant="outline" size="sm" asChild>
          <Link to={`/lists/${l.id}`}>Ouvrir</Link>
        </Button>
        <Button variant="destructive" size="sm" onClick={() => setASupprimer(l)}>
          Supprimer
        </Button>
      </>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Mes listes de courses</h1>
        <p className="mt-1 text-muted-foreground">Vos listes sont privées : vous seul pouvez les voir.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Nouvelle liste</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="grid flex-1 gap-2">
              <Label htmlFor="list-name">Nom</Label>
              <Input
                id="list-name"
                placeholder="Courses de la semaine"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                required
              />
            </div>
            <Button type="submit" disabled={adding}>
              <Plus /> {adding ? 'Création...' : 'Créer'}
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

      <DataTable
        columns={columns}
        data={lists}
        renderActions={renderActions}
        emptyMessage={loading ? 'Chargement...' : "Vous n'avez pas encore de liste"}
      />

      <ConfirmModal
        open={aSupprimer !== null}
        message={`Supprimer la liste « ${majuscule(aSupprimer?.name)} » et tous ses articles ?`}
        onConfirm={confirmerSuppression}
        onCancel={() => setASupprimer(null)}
        loading={deleting}
      />
    </div>
  );
}
