import { useId } from 'react';
import { Input } from '@/components/ui/input';
import { SUGGESTIONS_UNITES } from '@/lib/format';

// Champ « Unité » qui propose les unités écrites en entier (grammes, pièces...)
export default function UniteInput(props) {
  const listId = useId();
  return (
    <>
      <Input list={listId} maxLength={20} autoComplete="off" {...props} />
      <datalist id={listId}>
        {SUGGESTIONS_UNITES.map((u) => (
          <option key={u} value={u} />
        ))}
      </datalist>
    </>
  );
}
