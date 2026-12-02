import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import DataTable from '../components/DataTable.jsx';
import { Alert, AlertDescription } from '@/components/ui/alert';

const LIMIT = 10; // nombre d'ingrédients par page

export default function Ingredients() {
  // Liste : recherche et pagination faites par le serveur (?search=&page=&limit=)
  const [ingredients, setIngredients] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // "ignore" évite d'afficher une vieille réponse si on a retapé entre-temps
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
  }, [search, page]);

  // Appelé par le DataTable 300 ms après la dernière frappe
  function handleSearch(texte) {
    setSearch(texte);
    setPage(1); // une nouvelle recherche repart de la page 1
  }

  const columns = [
    { key: 'name', label: 'Nom', render: (i) => <span className="font-medium">{i.name}</span> },
    { key: 'default_unit', label: 'Unité', render: (i) => i.default_unit || '—' },
    // creator est NULL si le compte du créateur a été supprimé
    { key: 'creator', label: 'Ajouté par', render: (i) => i.creator || '—' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Ingrédients</h1>
        <p className="mt-1 text-muted-foreground">
          Catalogue commun : tout le monde peut l'utiliser dans ses recettes et ses listes.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <DataTable
        columns={columns}
        data={ingredients}
        emptyMessage={loading ? 'Chargement...' : 'Aucun ingrédient trouvé'}
        onSearch={handleSearch}
        onPageChange={setPage}
        page={page}
        limit={LIMIT}
        total={total}
      />
    </div>
  );
}