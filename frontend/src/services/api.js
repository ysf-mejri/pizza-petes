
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

  // Ajouter le token JWT si disponible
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

  // Récupérer la liste des utilisateurs
  getAll: () => request("/admin/utilisateurs"),

  // Activer ou désactiver un compte utilisateur
  changerStatut: (id, actif) =>
    request(`/admin/utilisateurs/${id}/statut?actif=${actif}`, {
      method: "PATCH",
    }),
};

// ======================================
// PROFIL DU CLIENT CONNECTÉ
// ======================================

export const profilAPI = {
  getProfil: () => request("/auth/profil"),
};

// ======================================
// CATALOGUE CLIENT
// ======================================

export const pizzaAPI = {
  getCatalogueClient: () => request("/pizzas"),
};

// ======================================
// GESTION DES FAVORIS 
// ======================================

export const favoriAPI = {
  // Récupérer les pizzas favorites
  getPizzas: () => request("/favoris/pizzas"),

  // Ajouter une pizza aux favoris
  ajouterPizza: (idPizza) =>
    request(`/favoris/pizzas/${idPizza}`, {
      method: "POST",
    }),

  // Retirer une pizza des favoris
  supprimerPizza: (idPizza) =>
    request(`/favoris/pizzas/${idPizza}`, {
      method: "DELETE",
    }),

  // Récupérer les commandes favorites
  getCommandes: () => request("/favoris/commandes"),

  // Ajouter une commande aux favoris
  ajouterCommande: (idCommande) =>
    request(`/favoris/commandes/${idCommande}`, {
      method: "POST",
    }),

  // Retirer une commande des favoris
  supprimerCommande: (idCommande) =>
    request(`/favoris/commandes/${idCommande}`, {
      method: "DELETE",
    }),
};

// ======================================
// GESTION DU PANIER
// ======================================

export const panierAPI = {
  // Consulter les articles du panier
  getAll: () => request("/panier"),

  // Consulter le prix total du panier
  getTotal: () => request("/panier/total"),

  // Ajouter une pizza personnalisée au panier
  ajouter: (data) =>
    request("/panier/ajouter", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};