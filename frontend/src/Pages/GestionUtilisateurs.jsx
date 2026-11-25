
import { useEffect, useState } from "react";
import { utilisateurAPI } from "../services/api";
import "./GestionUtilisateurs.css";

function GestionUtilisateurs() {

  // Liste des utilisateurs récupérés depuis le backend
  const [users, setUsers] = useState([]);

  // États de chargement et de gestion des erreurs
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  // Recherche et filtres
  const [recherche, setRecherche] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("Tous");
  const [filtreRole, setFiltreRole] = useState("Tous");

  // Récupérer les utilisateurs depuis PostgreSQL
  useEffect(() => {
    chargerUtilisateurs();
  }, []);

  async function chargerUtilisateurs() {
    try {
      setChargement(true);
      setErreur("");

      const donnees = await utilisateurAPI.getAll();
      setUsers(donnees);

    } catch (error) {
      setErreur(error.message);
    } finally {
      setChargement(false);
    }
  }

  // Activer ou désactiver un utilisateur
  async function changerStatut(id, actif) {

    const confirmation = window.confirm(
      actif
        ? "Voulez-vous vraiment activer ce compte ?"
        : "Voulez-vous vraiment désactiver ce compte ?"
    );

    if (!confirmation) return;

    try {
      setErreur("");

      const utilisateurModifie =
        await utilisateurAPI.changerStatut(id, actif);

      // Mettre à jour uniquement l'utilisateur concerné
      setUsers((anciensUsers) =>
        anciensUsers.map((user) =>
          user.id === id ? utilisateurModifie : user
        )
      );

    } catch (error) {
      setErreur(error.message);
    }
  }

  // Filtrer les utilisateurs selon la recherche et les filtres
  const utilisateursFiltres = users.filter((user) => {

    const correspondRecherche =
      `${user.nom} ${user.prenom} ${user.email}`
        .toLowerCase()
        .includes(recherche.toLowerCase());

    const correspondStatut =
      filtreStatut === "Tous" ||
      (filtreStatut === "Actif" && user.actif) ||
      (filtreStatut === "Désactivé" && !user.actif);

    const correspondRole =
      filtreRole === "Tous" || user.role === filtreRole;

    return correspondRecherche &&
      correspondStatut &&
      correspondRole;
  });

  // Calcul des statistiques
  const totalActifs = users.filter((user) => user.actif).length;
  const totalInactifs = users.filter((user) => !user.actif).length;

  return (
    <div className="users-page">

      <div className="users-heading">
        <div>
          <h1>Gestion des utilisateurs</h1>
          <p>Consultez et gérez les comptes utilisateurs.</p>
        </div>

        <span className="users-count">
          {users.length} utilisateur(s)
        </span>
      </div>

      {/* Statistiques */}
      <div className="users-stats">

        <div className="card users-card">
          <h3>Total utilisateurs</h3>
          <p>{users.length}</p>
        </div>

        <div className="card users-card">
          <h3>Comptes actifs</h3>
          <p>{totalActifs}</p>
        </div>

        <div className="card users-card">
          <h3>Comptes désactivés</h3>
          <p>{totalInactifs}</p>
        </div>

      </div>

      {/* Recherche et filtres */}
      <div className="users-filters">

        <input
          type="text"
          placeholder="Rechercher par nom ou email..."
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />

        <select
          value={filtreStatut}
          onChange={(e) => setFiltreStatut(e.target.value)}
        >
          <option value="Tous">Tous les statuts</option>
          <option value="Actif">Actifs</option>
          <option value="Désactivé">Désactivés</option>
        </select>

        <select
          value={filtreRole}
          onChange={(e) => setFiltreRole(e.target.value)}
        >
          <option value="Tous">Tous les rôles</option>
          <option value="ADMIN">Administrateur</option>
          <option value="CLIENT">Client</option>
        </select>

      </div>

      {/* Messages */}
      {erreur && (
        <p className="users-error">{erreur}</p>
      )}

      {chargement ? (
        <p>Chargement des utilisateurs...</p>
      ) : (

        <div className="users-table-wrapper">

          <table className="table users-table">

            <thead>
              <tr>
                <th>Nom</th>
                <th>Prénom</th>
                <th>Email</th>
                <th>Rôle</th>
                <th>Statut</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {utilisateursFiltres.length > 0 ? (

                utilisateursFiltres.map((user) => (

                  <tr key={user.id}>

                    <td>{user.nom}</td>
                    <td>{user.prenom}</td>
                    <td>{user.email}</td>

                    <td>
                      {user.role === "ADMIN"
                        ? "Administrateur"
                        : "Client"}
                    </td>

                    <td>
                      <span
                        className={`user-status ${
                          user.actif
                            ? "status-active"
                            : "status-inactive"
                        }`}
                      >
                        {user.actif ? "Actif" : "Désactivé"}
                      </span>
                    </td>

                    <td>
                      <button
                        className={`user-action-btn ${
                          user.actif
                            ? "deactivate-btn"
                            : "activate-btn"
                        }`}
                        onClick={() =>
                          changerStatut(user.id, !user.actif)
                        }
                        disabled={user.role === "ADMIN"}
                      >
                        {user.actif ? "Désactiver" : "Activer"}
                      </button>
                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td colSpan="6" className="users-empty">
                    Aucun utilisateur trouvé.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>
      )}

    </div>
  );
}

export default GestionUtilisateurs;
