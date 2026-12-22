
const API_URL = "http://localhost:8080/api";

// ==========================================
// RÉCUPÉRATION AUTOMATIQUE DU TOKEN JWT
// ==========================================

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

// ==========================================
// FONCTION COMMUNE POUR LES REQUÊTES HTTP
// ==========================================

async function request(endpoint, options = {}) {
  const token = getToken();

  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...options.headers
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  if (response.status === 204) {
    return null;
  }

  const responseText = await response.text();

  let data = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = responseText;
    }
  }

  if (!response.ok) {
    const message =
      typeof data === "string"
        ? data
        : data?.message ||
          data?.error ||
          `Erreur HTTP ${response.status}`;

    throw new Error(message);
  }

  return data;
}

// ==========================================
// PROFIL CLIENT
// ==========================================

export const profilAPI = {
  getProfil: () => request("/auth/profil")
};

// ==========================================
// PIZZAS / CATALOGUE
// ==========================================

export const pizzaAPI = {
  getCatalogueClient: () => request("/pizzas"),

  getAll: () => request("/pizzas"),

  getById: (id) => request(`/pizzas/${id}`)
};

// ==========================================
// FAVORIS
// ==========================================

export const favoriAPI = {
  getPizzas: () => request("/favoris/pizzas"),

  ajouterPizza: (id) =>
    request(`/favoris/pizzas/${id}`, {
      method: "POST"
    }),

  supprimerPizza: (id) =>
    request(`/favoris/pizzas/${id}`, {
      method: "DELETE"
    }),

  getCommandes: () => request("/favoris/commandes"),

  ajouterCommande: (id) =>
    request(`/favoris/commandes/${id}`, {
      method: "POST"
    }),

  supprimerCommande: (id) =>
    request(`/favoris/commandes/${id}`, {
      method: "DELETE"
    })
};

// ==========================================
// PANIER
// ==========================================

export const panierAPI = {
  getAll: () => request("/panier"),

  getTotal: () => request("/panier/total"),

  ajouter: (data) =>
    request("/panier/ajouter", {
      method: "POST",
      body: JSON.stringify(data)
    }),

  supprimer: (id) =>
    request(`/panier/${id}`, {
      method: "DELETE"
    }),

  modifierQuantite: (id, quantite) =>
    request(`/panier/${id}`, {
      method: "PUT",
      body: JSON.stringify({ quantite })
    })
};

// ==========================================
// TAILLES
// ==========================================

export const tailleAPI = {
  getAll: () => request("/tailles"),

  add: (data) =>
    request("/tailles", {
      method: "POST",
      body: JSON.stringify(data)
    }),

  update: (id, data) =>
    request(`/tailles/${id}`, {
      method: "PUT",
      body: JSON.stringify(data)
    }),

  delete: (id) =>
    request(`/tailles/${id}`, {
      method: "DELETE"
    })
};

// ==========================================
// PÂTES
// ==========================================

export const pateAPI = {
  getAll: () => request("/pates"),

  add: (data) =>
    request("/pates", {
      method: "POST",
      body: JSON.stringify(data)
    }),

  update: (id, data) =>
    request(`/pates/${id}`, {
      method: "PUT",
      body: JSON.stringify(data)
    }),

  delete: (id) =>
    request(`/pates/${id}`, {
      method: "DELETE"
    })
};

// ==========================================
// GARNITURES
// ==========================================

export const garnitureAPI = {
  getAll: () => request("/garnitures"),

  add: (data) =>
    request("/garnitures", {
      method: "POST",
      body: JSON.stringify(data)
    }),

  update: (id, data) =>
    request(`/garnitures/${id}`, {
      method: "PUT",
      body: JSON.stringify(data)
    }),

  delete: (id) =>
    request(`/garnitures/${id}`, {
      method: "DELETE"
    })
};

// ==========================================
// UTILISATEURS - ADMIN
// ==========================================

export const utilisateurAPI = {
  getAll: () => request("/admin/utilisateurs"),

  changerStatut: (id, actif) =>
    request(`/admin/utilisateurs/${id}/statut?actif=${actif}`, {
      method: "PATCH"
    })
};
