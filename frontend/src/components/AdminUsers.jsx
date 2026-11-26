
import { useEffect, useState } from 'react';
import './AdminUsers.css';

const API_URL = 'http://localhost:8081/api/utilisateurs';

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // Convertir les données du Backend vers le format du Frontend
  const convertirUtilisateur = (user) => ({
    id: user.idUtilisateur,
    nom: user.nom || '',
    prenom: user.prenom || '',
    email: user.email || '',
    telephone: user.telephone || '',
    role: user.role === 'ADMIN' ? 'Admin' : 'Client',
    adresse: user.adresse || '',
    ville: user.ville || '',
    statut: user.actif ? 'Actif' : 'Inactif',
  });

  // Récupérer les utilisateurs depuis PostgreSQL
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setMessage('');

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error('Impossible de récupérer les utilisateurs.');
      }

      const data = await response.json();

      setUsers(data.map(convertirUtilisateur));
    } catch (error) {
      setMessage(
        'Erreur de connexion au Backend. Vérifiez que Spring Boot est démarré.'
      );
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Charger les utilisateurs au démarrage
  useEffect(() => {
    fetchUsers();
  }, []);

  // Ouvrir le formulaire de modification
  const handleEdit = (user) => {
    setSelectedUser({ ...user });
    setErrors({});
    setMessage('');
  };

  // Modifier les champs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setSelectedUser((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: '',
    }));
  };

  // Normaliser le téléphone
  const normaliserTelephone = (telephone) => {
    let phone = telephone.replace(/[\s-]/g, '');

    if (phone.startsWith('+216')) {
      phone = phone.substring(4);
    }

    return phone;
  };

  // Validation des champs
  const validateForm = () => {
    const newErrors = {};

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const email = selectedUser.email.trim();

    if (!selectedUser.nom.trim()) {
      newErrors.nom = 'Le nom est obligatoire.';
    }

    if (!selectedUser.prenom.trim()) {
      newErrors.prenom = 'Le prénom est obligatoire.';
    }

    if (!email) {
      newErrors.email = "L'email est obligatoire.";
    } else if (!emailRegex.test(email)) {
      newErrors.email = 'Veuillez saisir une adresse email valide.';
    }

    const phone = normaliserTelephone(selectedUser.telephone);

    if (!phone) {
      newErrors.telephone = 'Le numéro de téléphone est obligatoire.';
    } else if (!/^[0-9]{8}$/.test(phone)) {
      newErrors.telephone =
        'Le numéro doit contenir exactement 8 chiffres.';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Enregistrer les modifications dans PostgreSQL
  const handleSave = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      setMessage('');

      const updatedData = {
        nom: selectedUser.nom.trim(),
        prenom: selectedUser.prenom.trim(),
        email: selectedUser.email.trim(),
        telephone: normaliserTelephone(selectedUser.telephone),
        adresse: selectedUser.adresse.trim(),
        ville: selectedUser.ville.trim(),
        role: selectedUser.role === 'Admin' ? 'ADMIN' : 'CLIENT',
        actif: selectedUser.statut === 'Actif',
      };

      const response = await fetch(`${API_URL}/${selectedUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        throw new Error(
          errorData?.detail ||
          errorData?.message ||
          'Erreur lors de la modification.'
        );
      }

      // Recharger les données depuis le Backend
      await fetchUsers();

      setSelectedUser(null);
      setErrors({});
      setMessage('Les modifications ont été enregistrées avec succès.');
    } catch (error) {
      setMessage(error.message);
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  // Annuler la modification
  const handleCancel = () => {
    setSelectedUser(null);
    setErrors({});
  };

  return (
    <div className="admin-users-page">

      {/* HEADER */}
      <div className="admin-header">
        <h1>Gestion des utilisateurs</h1>
        <p>Administration et modification des comptes utilisateurs</p>
      </div>

      {/* MESSAGE */}
      {message && (
        <div className="field-error" role="alert">
          {message}
        </div>
      )}

      {/* USERS TABLE */}
      <div className="users-card">

        <div className="users-card-header">
          <h2>Liste des utilisateurs</h2>
          <span>{users.length} utilisateurs</span>
        </div>

        <div className="users-table-container">
          <table className="users-table">

            <thead>
              <tr>
                <th>Utilisateur</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th>Rôle</th>
                <th>Statut</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6">Chargement des utilisateurs...</td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6">Aucun utilisateur trouvé.</td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.prenom} {user.nom}</td>
                    <td>{user.email}</td>
                    <td>{user.telephone}</td>
                    <td>{user.role}</td>

                    <td>
                      <span
                        className={`status-badge ${
                          user.statut === 'Actif' ? 'active' : 'inactive'
                        }`}
                      >
                        {user.statut}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="edit-button"
                        onClick={() => handleEdit(user)}
                      >
                        Modifier
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>
      </div>

      {/* EDIT FORM */}
      {selectedUser && (
        <div className="edit-card">

          <h2>Modifier un utilisateur</h2>
          <p>Mettre à jour les informations du compte utilisateur</p>

          <form onSubmit={handleSave} noValidate>

            <div className="edit-form-grid">

              {/* NOM */}
              <div className="form-group">
                <label htmlFor="nom">Nom</label>
                <input
                  id="nom"
                  type="text"
                  name="nom"
                  value={selectedUser.nom}
                  onChange={handleChange}
                  required
                />
                {errors.nom && (
                  <span className="field-error">{errors.nom}</span>
                )}
              </div>

              {/* PRENOM */}
              <div className="form-group">
                <label htmlFor="prenom">Prénom</label>
                <input
                  id="prenom"
                  type="text"
                  name="prenom"
                  value={selectedUser.prenom}
                  onChange={handleChange}
                  required
                />
                {errors.prenom && (
                  <span className="field-error">{errors.prenom}</span>
                )}
              </div>

              {/* EMAIL */}
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={selectedUser.email}
                  onChange={handleChange}
                  className={errors.email ? 'input-error' : ''}
                  required
                />

                {errors.email && (
                  <span className="field-error">{errors.email}</span>
                )}
              </div>

              {/* TELEPHONE */}
              <div className="form-group">
                <label htmlFor="telephone">Téléphone</label>
                <input
                  id="telephone"
                  type="tel"
                  name="telephone"
                  value={selectedUser.telephone}
                  onChange={handleChange}
                  className={errors.telephone ? 'input-error' : ''}
                  required
                />

                {errors.telephone && (
                  <span className="field-error">{errors.telephone}</span>
                )}
              </div>

              {/* ROLE */}
              <div className="form-group">
                <label htmlFor="role">Rôle</label>
                <select
                  id="role"
                  name="role"
                  value={selectedUser.role}
                  onChange={handleChange}
                >
                  <option value="Client">Client</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              {/* STATUT */}
              <div className="form-group">
                <label htmlFor="statut">Statut</label>
                <select
                  id="statut"
                  name="statut"
                  value={selectedUser.statut}
                  onChange={handleChange}
                >
                  <option value="Actif">Actif</option>
                  <option value="Inactif">Inactif</option>
                </select>
              </div>

              {/* ADRESSE */}
              <div className="form-group">
                <label htmlFor="adresse">Adresse</label>
                <input
                  id="adresse"
                  type="text"
                  name="adresse"
                  value={selectedUser.adresse}
                  onChange={handleChange}
                />
              </div>

              {/* VILLE */}
              <div className="form-group">
                <label htmlFor="ville">Ville</label>
                <input
                  id="ville"
                  type="text"
                  name="ville"
                  value={selectedUser.ville}
                  onChange={handleChange}
                />
              </div>

            </div>

            {/* ACTIONS */}
            <div className="form-actions">

              <button
                type="button"
                className="cancel-button"
                onClick={handleCancel}
                disabled={saving}
              >
                Annuler
              </button>

              <button
                type="submit"
                className="save-button"
                disabled={saving}
              >
                {saving
                  ? 'Enregistrement...'
                  : 'Enregistrer les modifications'}
              </button>

            </div>

          </form>
        </div>
      )}

    </div>
  );
}

export default AdminUsers;
