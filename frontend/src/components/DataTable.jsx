import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

// Composant générique : affiche n'importe quelle liste sous forme de tableau.
// Réutilisé dans Ingrédients, Mes recettes et Admin (utilisateurs).
//
// Props :
//   columns       : [{ key, label, render? }]  -> les colonnes à afficher
//   data          : tableau de lignes (chaque ligne doit avoir un id)
//   renderActions : (row) => boutons de la dernière colonne (facultatif)
//   emptyMessage  : texte affiché quand il n'y a aucune ligne
export default function DataTable({
  columns,
  data,
  renderActions,
  emptyMessage = 'Aucune donnée',
}) {
  // Nombre total de colonnes (utile pour la ligne "vide")
  const nbColumns = columns.length + (renderActions ? 1 : 0);

  return (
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
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={nbColumns} className="h-20 text-center text-muted-foreground">
                {emptyMessage}
              </TableCell>
            </TableRow>
          ) : (
            data.map((row) => (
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
  );
}
