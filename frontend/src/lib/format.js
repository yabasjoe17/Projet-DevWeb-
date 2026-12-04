// Petites fonctions d'affichage communes à toutes les pages

// Première lettre en majuscule : « william » → « William », « farine » → « Farine »
export function majuscule(texte) {
  if (!texte) return texte ?? '';
  return texte.charAt(0).toLocaleUpperCase('fr-FR') + texte.slice(1);
}

// Unités écrites en entier : [singulier, pluriel]
const UNITES = [
  { abrev: ['g', 'gr', 'grs'], mots: ['gramme', 'grammes'] },
  { abrev: ['kg', 'kgs'], mots: ['kilogramme', 'kilogrammes'] },
  { abrev: ['mg'], mots: ['milligramme', 'milligrammes'] },
  { abrev: ['ml'], mots: ['millilitre', 'millilitres'] },
  { abrev: ['cl'], mots: ['centilitre', 'centilitres'] },
  { abrev: ['dl'], mots: ['décilitre', 'décilitres'] },
  { abrev: ['l'], mots: ['litre', 'litres'] },
  { abrev: ['cas', 'cs', 'c à s', 'cuil à soupe'], mots: ['cuillère à soupe', 'cuillères à soupe'] },
  { abrev: ['cac', 'cc', 'c à c', 'cuil à café'], mots: ['cuillère à café', 'cuillères à café'] },
  { abrev: ['pc', 'pcs', 'pce', 'pces', 'piece'], mots: ['pièce', 'pièces'] },
  { abrev: [], mots: ['gousse', 'gousses'] },
  { abrev: [], mots: ['branche', 'branches'] },
  { abrev: [], mots: ['feuille', 'feuilles'] },
  { abrev: [], mots: ['tranche', 'tranches'] },
  { abrev: [], mots: ['pincée', 'pincées'] },
  { abrev: [], mots: ['sachet', 'sachets'] },
  { abrev: [], mots: ['boîte', 'boîtes'] },
  { abrev: [], mots: ['verre', 'verres'] },
  { abrev: [], mots: ['tasse', 'tasses'] },
];

// Toutes les écritures connues (g, G, gramme, Grammes...) → l'unité
const PAR_ECRITURE = new Map();
for (const u of UNITES) {
  for (const e of [...u.abrev, ...u.mots]) PAR_ECRITURE.set(e, u);
}

// « C. à s. », « c.à.s », « G. »... : on ignore les points, les majuscules et les espaces en trop
function trouver(unite) {
  const cle = unite
    .toLocaleLowerCase('fr-FR')
    .replace(/\./g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/ ?à ?/g, ' à ')
    .trim();
  return PAR_ECRITURE.get(cle);
}

// Unité après une quantité : « 200 grammes », « 1 gousse », « 3 pièces »
// (pluriel à partir de 2, comme en français)
export function formatUnite(unite, quantite) {
  if (!unite) return '';
  const u = trouver(unite);
  if (!u) return unite;
  return quantite >= 2 ? u.mots[1] : u.mots[0];
}

// Unité seule (colonne d'un tableau, suggestion) : « Grammes », « Pièces »
export function nomUnite(unite) {
  if (!unite) return '';
  const u = trouver(unite);
  return majuscule(u ? u.mots[1] : unite);
}

// Suggestions proposées dans les champs « Unité »
export const SUGGESTIONS_UNITES = UNITES.map((u) => u.mots[1]);
