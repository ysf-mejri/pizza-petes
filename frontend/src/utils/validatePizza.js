export function validatePizza({ nom, description, prix }) {
  const erreurs = {};

  const nomNet = (nom || "").trim();
  if (nomNet.length < 3 || nomNet.length > 50) {
    erreurs.nom = "Le nom doit contenir entre 3 et 50 caractères.";
  }

  if ((description || "").length > 200) {
    erreurs.description = "La description ne doit pas dépasser 200 caractères.";
  }

  const p = Number(prix);
  if (prix === "" || isNaN(p) || p <= 0) {
    erreurs.prix = "Le prix doit être un nombre supérieur à 0.";
  }

  return erreurs; // objet vide = formulaire valide
}