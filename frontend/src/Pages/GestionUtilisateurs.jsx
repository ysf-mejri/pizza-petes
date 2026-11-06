
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./GestionUtilisateurs.css";
import axios from "axios";
import { deconnecter } from "../utils/deconnexion";
import ConfirmLogout from "./ConfirmLogout";

function GestionUtilisateurs() {
  const navigate = useNavigate();

  const [utilisateurs, setUtilisateurs] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Confirmation de déconnexion
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    deconnecter();
    navigate("/login");
  };

  // US-16 : Modification des utilisateurs
  const [selectedUser, setSelectedUser] = useState(null);

  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    adresse: "",
    ville: "",
    role: "CLIENT",
    actif: true,
  });

  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Récupérer les utilisateurs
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

  // Supprimer un utilisateur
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

  // Activer ou désactiver un utilisateur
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

  // Ouvrir le modal avec les informations de l'utilisateur
  const handleEdit = (user) => {
    setSelectedUser(user);

    setFormData({
      nom: user.nom || "",
      prenom: user.prenom || "",
      email: user.email || "",
      telephone: user.telephone || "",
      adresse: user.adresse || "",
      ville: user.ville || "",
      role: user.role || "CLIENT",
      actif: user.actif ?? true,
    });

    setFormErrors({});
  };

  // Fermer le modal
  const handleCloseModal = () => {
    setSelectedUser(null);
    setFormErrors({});
  };

  // Modifier les valeurs du formulaire
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setFormErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Validation des informations
  const validateForm = () => {
    const errors = {};

    if (!formData.nom.trim()) {
      errors.nom = "Le nom est obligatoire.";
    }

    if (!formData.prenom.trim()) {
      errors.prenom = "Le prénom est obligatoire.";
    }

    if (!formData.email.trim()) {
      errors.email = "L'email est obligatoire.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Format d'email invalide.";
    }

    if (!formData.telephone.trim()) {
      errors.telephone = "Le téléphone est obligatoire.";
    } else if (!/^[0-9]{8}$/.test(formData.telephone)) {
      errors.telephone = "Le téléphone doit contenir 8 chiffres.";
    }

    if (!formData.adresse.trim()) {
      errors.adresse = "L'adresse est obligatoire.";
    }

    if (!formData.ville.trim()) {
      errors.ville = "La ville est obligatoire.";
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  // Enregistrer les modifications
  const handleSave = async (e) => {
    e.preventDefault();

    if (!validateForm() || !selectedUser) {
      return;
    }

    try {
      setSaving(true);

      const token = localStorage.getItem("token");

      const response = await axios.put(
        `http://localhost:8080/api/utilisateurs/${selectedUser.idUtilisateur}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const utilisateurModifie = response.data;

      setUtilisateurs((prev) =>
        prev.map((user) =>
          user.idUtilisateur === selectedUser.idUtilisateur
            ? utilisateurModifie
            : user
        )
      );

      handleCloseModal();
      alert("Utilisateur modifié avec succès.");
    } catch (err) {
      console.error("Erreur modification :", err.response || err);

      if (err.response?.status === 400) {
        const erreursBackend = err.response.data;

        if (typeof erreursBackend === "object" && erreursBackend !== null) {
          setFormErrors(erreursBackend);
        } else {
          alert("Les informations saisies sont invalides.");
        }
      } else {
        alert(
          err.response?.data?.message ||
          "Erreur lors de la modification de l'utilisateur."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // Filtrer les utilisateurs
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

      {/* MODAL DE CONFIRMATION DE DÉCONNEXION */}
      {showLogoutConfirm && (
        <ConfirmLogout
          onConfirm={confirmLogout}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}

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
                            onClick={() => handleEdit(user)}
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

      {/* MODAL DE MODIFICATION */}
      {selectedUser && (
        <div
          className="edit-modal-overlay"
          onClick={handleCloseModal}
        >
          <div
            className="edit-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="edit-modal-header">
              <div>
                <h2>Modifier un utilisateur</h2>
                <p>Modifiez les informations du compte.</p>
              </div>

              <button
                type="button"
                className="modal-close-button"
                onClick={handleCloseModal}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="edit-form-grid">

                <div className="edit-form-group">
                  <label htmlFor="nom">Nom</label>
                  <input
                    id="nom"
                    name="nom"
                    value={formData.nom}
                    onChange={handleChange}
                  />
                  {formErrors.nom && (
                    <span className="form-error">{formErrors.nom}</span>
                  )}
                </div>

                <div className="edit-form-group">
                  <label htmlFor="prenom">Prénom</label>
                  <input
                    id="prenom"
                    name="prenom"
                    value={formData.prenom}
                    onChange={handleChange}
                  />
                  {formErrors.prenom && (
                    <span className="form-error">{formErrors.prenom}</span>
                  )}
                </div>

                <div className="edit-form-group">
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                  {formErrors.email && (
                    <span className="form-error">{formErrors.email}</span>
                  )}
                </div>

                <div className="edit-form-group">
                  <label htmlFor="telephone">Téléphone</label>
                  <input
                    id="telephone"
                    name="telephone"
                    value={formData.telephone}
                    onChange={handleChange}
                    maxLength="8"
                  />
                  {formErrors.telephone && (
                    <span className="form-error">{formErrors.telephone}</span>
                  )}
                </div>

                <div className="edit-form-group">
                  <label htmlFor="adresse">Adresse</label>
                  <input
                    id="adresse"
                    name="adresse"
                    value={formData.adresse}
                    onChange={handleChange}
                  />
                  {formErrors.adresse && (
                    <span className="form-error">{formErrors.adresse}</span>
                  )}
                </div>

                <div className="edit-form-group">
                  <label htmlFor="ville">Ville</label>
                  <input
                    id="ville"
                    name="ville"
                    value={formData.ville}
                    onChange={handleChange}
                  />
                  {formErrors.ville && (
                    <span className="form-error">{formErrors.ville}</span>
                  )}
                </div>

                <div className="edit-form-group">
                  <label htmlFor="role">Rôle</label>
                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                  >
                    <option value="CLIENT">Client</option>
                    <option value="ADMIN">Administrateur</option>
                  </select>
                </div>

                <div className="edit-form-group edit-checkbox-group">
                  <label htmlFor="actif">Statut du compte</label>
                  <label className="edit-checkbox-label">
                    <input
                      id="actif"
                      name="actif"
                      type="checkbox"
                      checked={formData.actif}
                      onChange={handleChange}
                    />
                    Compte actif
                  </label>
                </div>

              </div>

              <div className="edit-modal-actions">
                <button
                  type="button"
                  className="modal-cancel-button"
                  onClick={handleCloseModal}
                  disabled={saving}
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="modal-save-button"
                  disabled={saving}
                >
                  {saving ? "Enregistrement..." : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="users-footer">
        <p>© 2026 Pizza Pete's - Tous droits réservés.</p>
        <p>Contact : pizzapetes@gmail.com</p>
      </footer>

    </div>
  );
}

export default GestionUtilisateurs;
