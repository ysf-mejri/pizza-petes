
import { useEffect, useState } from 'react';
import './AdminUsers.css';

const API_URL = 'http://localhost:8081/api/utilisateurs';

// Transformer les données reçues du Backend
function convertirUtilisateur(user) {
    return {
        id: user.id ?? user.idUtilisateur,
        nom: user.nom ?? '',
        prenom: user.prenom ?? '',
        email: user.email ?? '',
        telephone: user.telephone ?? '',
        role: user.role ?? 'CLIENT',
        adresse: user.adresse ?? '',
        ville: user.ville ?? '',
        actif: user.actif ?? user.statut === 'Actif'
    };
}

function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);

    const [formData, setFormData] = useState({
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        role: 'CLIENT',
        adresse: '',
        ville: '',
        actif: true
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    const getToken = () => localStorage.getItem('token');

    // Récupérer les utilisateurs depuis le Backend
    const fetchUsers = async () => {
        try {
            setLoading(true);
            setMessage('');

            const token = getToken();

            if (!token) {
                throw new Error('Vous devez vous connecter pour accéder à cette page.');
            }

            const response = await fetch(API_URL, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (!response.ok) {
                if (response.status === 401 || response.status === 403) {
                    throw new Error('Accès refusé. Réservé aux administrateurs.');
                }

                throw new Error('Impossible de récupérer les utilisateurs.');
            }

            const data = await response.json();

            setUsers(data.map(convertirUtilisateur));

        } catch (error) {
            setMessage(error.message);
            setMessageType('error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Ouvrir le formulaire de modification
    const handleEdit = (user) => {
        setSelectedUser(user);

        setFormData({
            nom: user.nom,
            prenom: user.prenom,
            email: user.email,
            telephone: user.telephone,
            role: user.role,
            adresse: user.adresse,
            ville: user.ville,
            actif: user.actif
        });

        setErrors({});
        setMessage('');
    };

    // Modifier les champs du formulaire
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

        setErrors((previous) => ({
            ...previous,
            [name]: ''
        }));
    };

    // Vérifier les données saisies
    const validateForm = () => {
        const newErrors = {};

        if (!formData.nom.trim()) {
            newErrors.nom = 'Le nom est obligatoire.';
        }

        if (!formData.prenom.trim()) {
            newErrors.prenom = 'Le prénom est obligatoire.';
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formData.email.trim()) {
            newErrors.email = "L'email est obligatoire.";
        } else if (!emailRegex.test(formData.email)) {
            newErrors.email = 'Veuillez saisir un email valide.';
        }

        const telephoneRegex = /^[0-9]{8}$/;
        const telephone = formData.telephone.replace(/\s/g, '');

        if (!telephone) {
            newErrors.telephone = 'Le téléphone est obligatoire.';
        } else if (!telephoneRegex.test(telephone)) {
            newErrors.telephone = 'Le téléphone doit contenir 8 chiffres.';
        }

        if (!formData.adresse.trim()) {
            newErrors.adresse = "L'adresse est obligatoire.";
        }

        if (!formData.ville.trim()) {
            newErrors.ville = 'La ville est obligatoire.';
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    // Enregistrer les modifications dans la base de données
    const handleSave = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        try {
            setSaving(true);
            setMessage('');

            const token = getToken();

            const updatedData = {
                nom: formData.nom.trim(),
                prenom: formData.prenom.trim(),
                email: formData.email.trim(),
                telephone: formData.telephone.replace(/\s/g, ''),
                role: formData.role,
                adresse: formData.adresse.trim(),
                ville: formData.ville.trim(),
                actif: formData.actif
            };

            const response = await fetch(`${API_URL}/${selectedUser.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(updatedData)
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(
                    errorText || 'Erreur lors de la modification de l’utilisateur.'
                );
            }

            const updatedUser = await response.json();

            // Mettre à jour la liste sans recharger la page
            setUsers((previousUsers) =>
                previousUsers.map((user) =>
                    user.id === selectedUser.id
                        ? convertirUtilisateur(updatedUser)
                        : user
                )
            );

            setSelectedUser(null);
            setErrors({});

            setMessage('Les informations de l’utilisateur ont été modifiées avec succès.');
            setMessageType('success');

        } catch (error) {
            setMessage(error.message);
            setMessageType('error');
        } finally {
            setSaving(false);
        }
    };

    // Annuler la modification
    const handleCancel = () => {
        setSelectedUser(null);
        setErrors({});
        setMessage('');
    };

    return (
        <div className="admin-users-page">

            <div className="users-header">
                <div>
                    <h1>Gestion des utilisateurs</h1>
                    <p>Consulter et modifier les informations des utilisateurs.</p>
                </div>

                <div className="users-count">
                    Total utilisateurs : <strong>{users.length}</strong>
                </div>
            </div>

            {/* Message de succès ou d'erreur */}
            {message && (
                <div className={`message ${messageType}`}>
                    {message}
                </div>
            )}

            {/* Formulaire de modification */}
            {selectedUser && (
                <div className="users-card edit-card">

                    <h2>Modifier les informations de l'utilisateur</h2>

                    <form onSubmit={handleSave}>

                        <div className="edit-form-grid">

                            <div className="form-group">
                                <label>Nom</label>
                                <input
                                    type="text"
                                    name="nom"
                                    value={formData.nom}
                                    onChange={handleChange}
                                    className={errors.nom ? 'input-error' : ''}
                                />
                                {errors.nom && (
                                    <span className="field-error">{errors.nom}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Prénom</label>
                                <input
                                    type="text"
                                    name="prenom"
                                    value={formData.prenom}
                                    onChange={handleChange}
                                    className={errors.prenom ? 'input-error' : ''}
                                />
                                {errors.prenom && (
                                    <span className="field-error">{errors.prenom}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className={errors.email ? 'input-error' : ''}
                                />
                                {errors.email && (
                                    <span className="field-error">{errors.email}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Téléphone</label>
                                <input
                                    type="text"
                                    name="telephone"
                                    value={formData.telephone}
                                    onChange={handleChange}
                                    maxLength="8"
                                    className={errors.telephone ? 'input-error' : ''}
                                />
                                {errors.telephone && (
                                    <span className="field-error">{errors.telephone}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Adresse</label>
                                <input
                                    type="text"
                                    name="adresse"
                                    value={formData.adresse}
                                    onChange={handleChange}
                                    className={errors.adresse ? 'input-error' : ''}
                                />
                                {errors.adresse && (
                                    <span className="field-error">{errors.adresse}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Ville</label>
                                <input
                                    type="text"
                                    name="ville"
                                    value={formData.ville}
                                    onChange={handleChange}
                                    className={errors.ville ? 'input-error' : ''}
                                />
                                {errors.ville && (
                                    <span className="field-error">{errors.ville}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Rôle</label>
                                <select
                                    name="role"
                                    value={formData.role}
                                    onChange={handleChange}
                                >
                                    <option value="CLIENT">Client</option>
                                    <option value="ADMIN">Administrateur</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Statut</label>
                                <select
                                    value={formData.actif ? 'true' : 'false'}
                                    onChange={(e) =>
                                        setFormData((previous) => ({
                                            ...previous,
                                            actif: e.target.value === 'true'
                                        }))
                                    }
                                >
                                    <option value="true">Actif</option>
                                    <option value="false">Inactif</option>
                                </select>
                            </div>

                        </div>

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
                                {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
                            </button>
                        </div>

                    </form>
                </div>
            )}

            {/* Tableau des utilisateurs */}
            <div className="users-card">

                <h2>Liste des utilisateurs</h2>

                {loading ? (
                    <p>Chargement des utilisateurs...</p>
                ) : users.length === 0 ? (
                    <p>Aucun utilisateur trouvé.</p>
                ) : (
                    <div className="table-container">
                        <table className="users-table">

                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nom</th>
                                    <th>Prénom</th>
                                    <th>Email</th>
                                    <th>Téléphone</th>
                                    <th>Rôle</th>
                                    <th>Ville</th>
                                    <th>Statut</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {users.map((user) => (
                                    <tr key={user.id}>
                                        <td>{user.id}</td>
                                        <td>{user.nom}</td>
                                        <td>{user.prenom}</td>
                                        <td>{user.email}</td>
                                        <td>{user.telephone}</td>
                                        <td>
                                            {user.role === 'ADMIN'
                                                ? 'Administrateur'
                                                : 'Client'}
                                        </td>
                                        <td>{user.ville}</td>
                                        <td>
                                            <span className={
                                                user.actif
                                                    ? 'status-active'
                                                    : 'status-inactive'
                                            }>
                                                {user.actif ? 'Actif' : 'Inactif'}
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
                )}

            </div>

        </div>
    );
}

export default AdminUsers;
