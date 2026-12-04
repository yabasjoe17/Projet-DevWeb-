import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Plus } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import DataTable from '../components/DataTable.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import UniteInput from '../components/UniteInput.jsx';
import { majuscule, nomUnite } from '@/lib/format';
import { useTitre } from '@/lib/useTitre';

const LIMIT = 10;

export default function Ingredients() {
  const { user } = useAuth();

  const [ingredients, setIngredients] = useState([]);
  useTitre('Ingrédients');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [unit, setUnit] = useState('');
  const [adding, setAdding] = useState(false);
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');

  const [aSupprimer, setASupprimer] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    const params = new URLSearchParams({ search, page, limit: LIMIT });
    apiFetch(`/ingredients?${params}`)
      .then((data) => {
        if (ignore) return;
        setIngredients(data.data);
        setTotal(data.total);
      })
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [search, page, reload]);

  function handleSearch(texte) {
    setSearch(texte);
    setPage(1);
  }

  async function handleAdd(e) {
    e.preventDefault();
    setFormError('');
    setSuccess('');
    setAdding(true);
    try {
      const data = await apiFetch('/ingredients', {
        method: 'POST',
        body: { name, default_unit: unit || undefined },
      });
      setSuccess(`« ${majuscule(data.ingredient.name)} » a été ajouté au catalogue.`);
      setName('');
      setUnit('');
      setReload((n) => n + 1);
    } catch (err) {
      setFormError(err.message);
    }
    setAdding(false);
  }

  async function confirmerSuppression() {
    setDeleting(true);
    setError('');
    try {
      await apiFetch(`/ingredients/${aSupprimer.id}`, { method: 'DELETE' });
      if (ingredients.length === 1 && page > 1) setPage(page - 1);
      else setReload((n) => n + 1);
    } catch (err) {
      setError(err.message);
    }
    setASupprimer(null);
    setDeleting(false);
  }

  const columns = [
    { key: 'name', label: 'Nom', render: (i) => <span className="font-medium">{majuscule(i.name)}</span> },
    { key: 'default_unit', label: 'Unité', render: (i) => nomUnite(i.default_unit) || '—' },
    { key: 'creator', label: 'Ajouté par', render: (i) => majuscule(i.creator) || '—' },
  ];

  function renderActions(i) {
    if (i.created_by !== user.id && user.role !== 'admin') return null;
    return (
      <Button variant="destructive" size="sm" onClick={() => setASupprimer(i)}>
        Supprimer
      </Button>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Ingrédients</h1>
        <p className="mt-1 text-muted-foreground">
          Catalogue commun : tout le monde peut l'utiliser dans ses recettes et ses listes.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ajouter un ingrédient</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="grid flex-1 gap-2">
              <Label htmlFor="name">Nom</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required />
            </div>
            <div className="grid gap-2 sm:w-40">
              <Label htmlFor="unit">Unité (facultatif)</Label>
              <UniteInput id="unit" placeholder="Grammes, pièces..." value={unit} onChange={(e) => setUnit(e.target.value)} />
            </div>
            <Button type="submit" variant="brand" disabled={adding}>
              <Plus /> {adding ? 'Ajout...' : 'Ajouter'}
            </Button>
          </form>
          {formError && (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}
          {success && (
            <Alert className="mt-4">
              <CheckCircle2 />
              <AlertDescription>{success}</AlertDescription>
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
        data={ingredients}
        renderActions={renderActions}
        emptyMessage={loading ? 'Chargement...' : 'Aucun ingrédient trouvé'}
        onSearch={handleSearch}
        onPageChange={setPage}
        page={page}
        limit={LIMIT}
        total={total}
      />

      <ConfirmModal
        open={aSupprimer !== null}
        message={`Supprimer « ${majuscule(aSupprimer?.name)} » du catalogue ?`}
        onConfirm={confirmerSuppression}
        onCancel={() => setASupprimer(null)}
        loading={deleting}
      />
    </div>
  );
}