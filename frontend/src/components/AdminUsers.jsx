
import { useState } from 'react';
import './AdminUsers.css';

function AdminUsers() {
  const [users, setUsers] = useState([
    {
      id: 1,
      nom: 'Souli',
      prenom: 'Moemen',
      email: 'moemen@gmail.com',
      telephone: '22123456',
      role: 'Client',
      adresse: 'Rue de Tunis',
      ville: 'Bizerte',
      statut: 'Actif',
    },
    {
      id: 2,
      nom: 'Ben Ali',
      prenom: 'Ahmed',
      email: 'ahmed@gmail.com',
      telephone: '98123456',
      role: 'Client',
      adresse: 'Avenue Habib Bourguiba',
      ville: 'Tunis',
      statut: 'Actif',
    },
    {
      id: 3,
      nom: 'Trabelsi',
      prenom: 'Sarra',
      email: 'sarra@gmail.com',
      telephone: '55123456',
      role: 'Client',
      adresse: 'Rue de Marseille',
      ville: 'Sousse',
      statut: 'Inactif',
    },
  ]);

  const [selectedUser, setSelectedUser] = useState(null);
  const [errors, setErrors] = useState({});

  // Ouvrir le formulaire de modification
  const handleEdit = (user) => {
    setSelectedUser({ ...user });
    setErrors({});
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

  // Validation des champs
  const validateForm = () => {
    const newErrors = {};

    // Validation Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const email = selectedUser.email.trim();

    if (!email) {
      newErrors.email = 'L email est obligatoire.';
    } else if (!emailRegex.test(email)) {
      newErrors.email = 'Veuillez saisir une adresse email valide.';
    }

    // Validation Téléphone tunisien
    const phone = selectedUser.telephone.replace(/[\s-]/g, '');
    const phoneRegex = /^(?:\+216)?[0-9]{8}$/;

    if (!phone) {
      newErrors.telephone = 'Le numéro de téléphone est obligatoire.';
    } else if (!phoneRegex.test(phone)) {
      newErrors.telephone =
        'Le numéro doit contenir 8 chiffres (avec +216 si nécessaire).';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Enregistrer les modifications
  const handleSave = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const updatedUser = {
      ...selectedUser,
      email: selectedUser.email.trim(),
      telephone: selectedUser.telephone.trim(),
    };

    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === updatedUser.id ? updatedUser : user
      )
    );

    setSelectedUser(null);
    setErrors({});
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
              {users.map((user) => (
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
              ))}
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
              >
                Annuler
              </button>

              <button type="submit" className="save-button">
                Enregistrer les modifications
              </button>

            </div>

          </form>
        </div>
      )}

    </div>
  );
}

export default AdminUsers;
