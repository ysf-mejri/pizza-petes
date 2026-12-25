
const API_URL = "http://localhost:8080/api";

// Récupérer automatiquement le token JWT
function getToken() {
  const keys = ["token", "jwt", "accessToken"];

  for (const key of keys) {
    const token =
      localStorage.getItem(key) ||
      sessionStorage.getItem(key);

    if (token) {
      return token;
    }
  }

  return null;
}

// Fonction commune pour toutes les requêtes API
async function request(endpoint, options = {}) {
  const token = getToken();

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorMessage = await response.text();

    throw new Error(
      `Erreur API : ${response.status} - ${errorMessage}`
    );
  }

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();

  return text ? JSON.parse(text) : null;
}

// ======================================
// GESTION DES TAILLES
// ======================================

export const tailleAPI = {
  getAll: () => request("/tailles"),

  add: (data) =>
    request("/tailles", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id, data) =>
    request(`/tailles/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id) =>
    request(`/tailles/${id}`, {
      method: "DELETE",
    }),
};

// ======================================
// GESTION DES PÂTES
// ======================================

export const pateAPI = {
  getAll: () => request("/pates"),

  add: (data) =>
    request("/pates", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id, data) =>
    request(`/pates/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id) =>
    request(`/pates/${id}`, {
      method: "DELETE",
    }),
};

// ======================================
// GESTION DES GARNITURES
// ======================================

export const garnitureAPI = {
  getAll: () => request("/garnitures"),

  add: (data) =>
    request("/garnitures", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id, data) =>
    request(`/garnitures/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id) =>
    request(`/garnitures/${id}`, {
      method: "DELETE",
    }),
};

// ======================================
// GESTION DES UTILISATEURS
// ======================================

export const utilisateurAPI = {
  getAll: () => request("/admin/utilisateurs"),

  changerStatut: (id, actif) =>
    request(`/admin/utilisateurs/${id}/statut?actif=${actif}`, {
      method: "PATCH",
    }),
};

// ======================================
// CATALOGUE CLIENT
// ======================================

export const pizzaAPI = {
  getCatalogueClient: () => request("/admin/pizzas"),
};

// ======================================
// GESTION DES FAVORIS
// ======================================

export const favoriAPI = {
  getPizzas: () => request("/favoris/pizzas"),

  ajouterPizza: (idPizza) =>
    request(`/favoris/pizzas/${idPizza}`, {
      method: "POST",
    }),

  supprimerPizza: (idPizza) =>
    request(`/favoris/pizzas/${idPizza}`, {
      method: "DELETE",
    }),

  getCommandes: () => request("/favoris/commandes"),

  ajouterCommande: (idCommande) =>
    request(`/favoris/commandes/${idCommande}`, {
      method: "POST",
    }),

  supprimerCommande: (idCommande) =>
    request(`/favoris/commandes/${idCommande}`, {
      method: "DELETE",
    }),
};

// ======================================
// GESTION DU PANIER - US10
// ======================================

export const panierAPI = {
  getAll: () => request("/panier"),

  ajouter: (data) =>
    request("/panier/ajouter", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  modifierQuantite: (idArticle, quantite) =>
    request(`/panier/articles/${idArticle}`, {
      method: "PUT",
      body: JSON.stringify({ quantite }),
    }),

  supprimerArticle: (idArticle) =>
    request(`/panier/articles/${idArticle}`, {
      method: "DELETE",
    }),
};

// ======================================
// GESTION DES COMMANDES - US12
// ======================================

export const commandeAPI = {
  // US12 - Créer une commande
  creer: (data) =>
    request("/commandes", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Suivi de commande
  getStatut: (idCommande) =>
    request(`/commandes/${idCommande}/statut`),

  // US13 - Historique des commandes du client
  historique: () =>
    request("/client/commandes/historique"),

  // US13 - Détails d'une commande
  getDetail: (idCommande) =>
    request(`/client/commandes/${idCommande}`),

  // US14 - Annuler une commande
  annuler: (idCommande) =>
    request(`/client/commandes/${idCommande}/annuler`, {
      method: "PUT",
    }),
};
