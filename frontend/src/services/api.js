
const API_URL = "http://localhost:8081/api";

// ======================================
// RÉCUPÉRATION DU TOKEN JWT
// ======================================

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

// ======================================
// FONCTION COMMUNE POUR LES REQUÊTES API
// ======================================

async function request(endpoint, options = {}) {
  const token = getToken();

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  // Ajouter le token JWT
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Gestion des erreurs
  if (!response.ok) {
    const errorMessage = await response.text();

    throw new Error(
      `Erreur API : ${response.status} - ${errorMessage}`
    );
  }

  // Réponse sans contenu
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
// GESTION DU PANIER CLIENT
// ======================================

export const panierAPI = {
  // Ajouter un article au panier
  ajouter: (data) =>
    request("/panier/ajouter", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Récupérer tous les articles du panier
  getAll: () => request("/panier"),
};

// ======================================
// GESTION DES COMMANDES CLIENT
// ======================================

export const commandeAPI = {
  // Créer une commande
  creer: (data) =>
    request("/commandes", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
