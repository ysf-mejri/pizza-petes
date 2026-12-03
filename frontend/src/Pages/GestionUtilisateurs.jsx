
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./GestionUtilisateurs.css";
import axios from "axios";
import { deconnecter } from "../utils/deconnexion";

function GestionUtilisateurs() {
  const navigate = useNavigate();

  const [utilisateurs, setUtilisateurs] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const handleLogout = () => {
    deconnecter();
    navigate("/login");
  };

  useEffect(() => {
    const recupererUtilisateurs = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
          "http://localhost:8080/api/utilisateurs",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setUtilisateurs(response.data);
      } catch (err) {
        console.error("Erreur API:", err.response || err);

        if (err.response?.status === 401) {
          setError("Session expirée ou authentification invalide. Veuillez vous reconnecter.");
        } else if (err.response?.status === 403) {
          setError("Accès refusé : seuls les administrateurs peuvent consulter cette page.");
        } else {
          setError(
            `Erreur ${err.response?.status || ""}: ${
              err.response?.data?.message || err.message
            }`
          );
        }
      } finally {
        setLoading(false);
      }
    };

    recupererUtilisateurs();
  }, []);

  const supprimerUtilisateur = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await axios.delete(
        `http://localhost:8080/api/utilisateurs/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUtilisateurs((prev) =>
        prev.filter((user) => user.idUtilisateur !== id)
      );

      alert("Utilisateur supprimé avec succès.");
    } catch (err) {
      console.error("Erreur suppression :", err.response || err);

      alert(
        err.response?.data?.message ||
        "Erreur lors de la suppression de l'utilisateur."
      );
    }
  };

  const changerStatut = async (id, actif) => {
    try {
      const token = localStorage.getItem("token");

      await axios.patch(
        `http://localhost:8080/api/utilisateurs/${id}/statut`,
        null,
        {
          params: { actif },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUtilisateurs((prev) =>
        prev.map((user) =>
          user.idUtilisateur === id
            ? { ...user, actif }
            : user
        )
      );

      alert(`Utilisateur ${actif ? "activé" : "désactivé"} avec succès.`);
    } catch (err) {
      console.error("Erreur changement statut :", err.response || err);

      alert(
        err.response?.data?.message ||
        "Erreur lors du changement de statut."
      );
    }
  };

  const utilisateursFiltres = utilisateurs.filter((user) => {
    const terme = recherche.trim().toLowerCase();
    const nom = (user.nom || "").toLowerCase();
    const prenom = (user.prenom || "").toLowerCase();
    const email = (user.email || "").toLowerCase();

    return (
      nom.includes(terme) ||
      prenom.includes(terme) ||
      email.includes(terme) ||
      `${prenom} ${nom}`.includes(terme)
    );
  });

  return (
    <div className="users-page">

      {/* HEADER */}
      <header className="users-header-bar">
        <div className="users-header-brand">
          <img
            src="/Logo.jpg"
            alt="Logo Pizza Pete's"
            className="users-logo"
          />

          <h2>Espace administratif</h2>
        </div>

        <button
          type="button"
          className="users-logout"
          onClick={handleLogout}
        >
          Déconnexion
        </button>
      </header>

      {/* CONTENU PRINCIPAL */}
      <main className="users-container">

        <div className="users-page-header">
          <button
            className="back-button"
            onClick={() => window.history.back()}
          >
            ← Retour
          </button>

          <h1 className="users-title">Gestion des utilisateurs</h1>
          <div className="users-title-line"></div>

          <p>
            Consultez et gérez les utilisateurs de Pizza Pete's.
          </p>
        </div>

        <div className="users-card">
          <div className="users-content-header">
            <div>
              <h2>Liste des utilisateurs</h2>
              <p>Retrouvez les informations des utilisateurs inscrits.</p>
            </div>

            <input
              type="text"
              className="users-search"
              placeholder="Rechercher un utilisateur..."
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
            />
          </div>

          {loading ? (
            <p>Chargement des utilisateurs...</p>
          ) : error ? (
            <p className="error-text">{error}</p>
          ) : (
            <div className="users-table-container">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Prénom</th>
                    <th>Email</th>
                    <th>Rôle</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {utilisateursFiltres.length > 0 ? (
                    utilisateursFiltres.map((user) => (
                      <tr key={user.idUtilisateur}>
                        <td>{user.nom}</td>
                        <td>{user.prenom}</td>
                        <td>{user.email}</td>

                        <td>
                          <span className="role-badge">
                            {user.role}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`status-badge ${
                              user.actif ? "active" : "inactive"
                            }`}
                          >
                            {user.actif ? "Actif" : "Inactif"}
                          </span>
                        </td>

                        <td className="users-actions">
                          <button
                            className="edit-button"
                            type="button"
                          >
                            Modifier
                          </button>

                          <button
                            className="toggle-button"
                            type="button"
                            onClick={() =>
                              changerStatut(
                                user.idUtilisateur,
                                !user.actif
                              )
                            }
                          >
                            {user.actif ? "Désactiver" : "Activer"}
                          </button>

                          <button
                            className="delete-button"
                            type="button"
                            onClick={() => {
                              const confirmation = window.confirm(
                                `Voulez-vous vraiment supprimer le compte de ${user.prenom} ${user.nom} ?`
                              );

                              if (confirmation) {
                                supprimerUtilisateur(user.idUtilisateur);
                              }
                            }}
                          >
                            Supprimer
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" style={{ textAlign: "center" }}>
                        Aucun utilisateur trouvé.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* FOOTER */}
      <footer className="users-footer">
        <p>© 2026 Pizza Pete's - Tous droits réservés.</p>
        <p>Contact : pizzapetes@gmail.com</p>
      </footer>

    </div>
  );
}

export default GestionUtilisateurs;
