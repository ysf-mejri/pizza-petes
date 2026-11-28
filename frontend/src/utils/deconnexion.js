
// Supprimer les informations d'authentification du navigateur
export function deconnecter() {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
}
