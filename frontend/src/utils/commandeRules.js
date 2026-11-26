export const STATUTS_ANNULABLES = ["en attente", "en préparation"];

export function peutEtreAnnulee(statut) {
  return STATUTS_ANNULABLES.includes(statut);
}