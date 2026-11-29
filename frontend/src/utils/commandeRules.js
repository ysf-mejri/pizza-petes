// Même règle que le serveur (le serveur reste la vraie protection)
export const STATUTS_ANNULABLES = ["EN_ATTENTE", "EN_PREPARATION"];

export function peutEtreAnnulee(statut) {
  return STATUTS_ANNULABLES.includes(statut);
}

export const LIBELLES_STATUT = {
  EN_ATTENTE: "En attente",
  EN_PREPARATION: "En préparation",
  PRETE: "Prête",
  LIVREE: "Livrée",
  ANNULEE: "Annulée",
};