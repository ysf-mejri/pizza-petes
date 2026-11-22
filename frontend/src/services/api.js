
const API_URL = "http://localhost:8080/api";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`Erreur API : ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const tailleAPI = {
  getAll: () => request("/tailles"),
  add: (data) => request("/tailles", {
    method: "POST",
    body: JSON.stringify(data),
  }),
  update: (id, data) => request(`/tailles/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  }),
  delete: (id) => request(`/tailles/${id}`, {
    method: "DELETE",
  }),
};

export const pateAPI = {
  getAll: () => request("/pates"),
  add: (data) => request("/pates", {
    method: "POST",
    body: JSON.stringify(data),
  }),
  update: (id, data) => request(`/pates/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  }),
  delete: (id) => request(`/pates/${id}`, {
    method: "DELETE",
  }),
};

export const garnitureAPI = {
  getAll: () => request("/garnitures"),
  add: (data) => request("/garnitures", {
    method: "POST",
    body: JSON.stringify(data),
  }),
  update: (id, data) => request(`/garnitures/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  }),
  delete: (id) => request(`/garnitures/${id}`, {
    method: "DELETE",
  }),
};
