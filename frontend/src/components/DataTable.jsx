import { useEffect, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

// Composant générique : affiche n'importe quelle liste sous forme de tableau,
// avec une barre de recherche et une pagination.
// Réutilisé dans Ingrédients, Mes recettes et Admin (utilisateurs).
//
// Props de base :
//   columns       : [{ key, label, render? }]  -> les colonnes à afficher
//   data          : tableau de lignes (chaque ligne doit avoir un id)
//   renderActions : (row) => boutons de la dernière colonne (facultatif)
//   emptyMessage  : texte affiché quand il n'y a aucune ligne
//
// Deux façons de l'utiliser :
//   1. Mode simple (rien d'autre à passer) : le composant cherche et découpe
//      lui-même les pages dans `data`.
//   2. Mode serveur (ex : page Ingrédients) : on passe onSearch, onPageChange,
//      page, limit et total. Le composant affiche seulement ; c'est la page qui
//      rappelle l'API avec ?search=&page=&limit=.
export default function DataTable({
  columns,
  data,
  renderActions,
  emptyMessage = 'Aucune donnée',
  onSearch,
  onPageChange,
  page: serverPage,
  limit = 10,
  total: serverTotal,
}) {
  const [search, setSearch] = useState('');
  const [localPage, setLocalPage] = useState(1);

  const serverMode = Boolean(onSearch || onPageChange);

  // Mode serveur : on attend 300 ms après la dernière frappe avant d'appeler onSearch
  // (debounce), pour ne pas envoyer une requête à chaque lettre.
  useEffect(() => {
    if (!onSearch) return;
    const timer = setTimeout(() => onSearch(search), 300);
    return () => clearTimeout(timer); // annule le timer si on retape avant 300 ms
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  // Mode simple : on filtre les lignes dont une colonne contient le texte cherché
  const filtered = serverMode
    ? data
    : data.filter((row) =>
        columns.some((col) =>
          String(row[col.key] ?? '').toLowerCase().includes(search.toLowerCase())
        )
      );

  // Pagination : soit donnée par le serveur, soit calculée ici
  const total = serverMode ? serverTotal ?? data.length : filtered.length;
  const nbPages = Math.max(1, Math.ceil(total / limit));
  // Math.min : si on supprime la dernière ligne de la dernière page,
  // on revient sur la page d'avant au lieu d'afficher une page vide ("Page 3 sur 2")
  const page = serverMode ? serverPage || 1 : Math.min(localPage, nbPages);
  const rows = serverMode ? data : filtered.slice((page - 1) * limit, page * limit);

  function changePage(newPage) {
    if (newPage < 1 || newPage > nbPages) return;
    if (onPageChange) onPageChange(newPage);
    else setLocalPage(newPage);
  }

  function handleSearch(event) {
    setSearch(event.target.value);
    if (!serverMode) setLocalPage(1); // une nouvelle recherche repart de la page 1
  }

  const nbColumns = columns.length + (renderActions ? 1 : 0);

  return (
    <div className="space-y-3">
      <Input
        type="search"
        placeholder="Rechercher..."
        value={search}
        onChange={handleSearch}
        className="max-w-xs"
      />

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((col) => (
                <TableHead key={col.key}>{col.label}</TableHead>
              ))}
              {renderActions && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={nbColumns} className="h-20 text-center text-muted-foreground">
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.id}>
                  {columns.map((col) => (
                    // render permet d'afficher autre chose que la valeur brute (ex : un badge)
                    <TableCell key={col.key}>{col.render ? col.render(row) : row[col.key]}</TableCell>
                  ))}
                  {renderActions && (
                    <TableCell className="text-right space-x-2">{renderActions(row)}</TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-end gap-2 text-sm">
        <Button variant="outline" size="sm" onClick={() => changePage(page - 1)} disabled={page <= 1}>
          Précédent
        </Button>
        <span>
          Page {page} sur {nbPages}
        </span>
        <Button variant="outline" size="sm" onClick={() => changePage(page + 1)} disabled={page >= nbPages}>
          Suivant
        </Button>
      </div>
    </div>
  );
}
