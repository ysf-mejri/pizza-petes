
import { useState } from 'react';
import './Profile.css';

function Profile() {
  const initialData = {
    nom: 'Souli',
    prenom: 'Moemen',
    email: 'moemen@example.com',
    adresse: 'Rue de Bizerte',
    telephone:'',
    ville: 'Bizerte'
  };

  const [profile, setProfile] = useState(initialData);
  const [formData, setFormData] = useState(initialData);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });

    setErrors({
      ...errors,
      [name]: ''
    });

    setMessage('');
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.nom.trim()) {
      newErrors.nom = 'Le nom est obligatoire';
    }

    if (!formData.prenom.trim()) {
      newErrors.prenom = 'Le prénom est obligatoire';
    }

    if (!formData.email.trim()) {
      newErrors.email = "L'email est obligatoire";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }
    
    if (!formData.telephone.trim()) {
      newErrors.telephone = 'Le numéro de téléphone est obligatoire';
    } else if (!/^(?:\+216)?[2459]\d{7}$/.test(formData.telephone.replace(/\s/g, ''))) {
      newErrors.telephone = 'Numéro de téléphone invalide';
    }
    return newErrors;
  };

  const handleSave = (e) => {
    e.preventDefault();

    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setProfile({ ...formData });
    setEditing(false);
    setErrors({});
    setMessage('Votre profil a été modifié avec succès !');
  };

  const handleCancel = () => {
    setFormData({ ...profile });
    setEditing(false);
    setErrors({});
    setMessage('');
  };

  const handleEdit = () => {
    setFormData({ ...profile });
    setEditing(true);
    setMessage('');
  };

  const fields = [
    { name: 'nom', label: 'Nom', placeholder: 'Votre nom' },
    { name: 'prenom', label: 'Prénom', placeholder: 'Votre prénom' },
    { name: 'email', label: 'Adresse email', placeholder: 'exemple@email.com', type: 'email' },
    { name: 'adresse', label: 'Adresse', placeholder: 'Votre adresse' },
    { name: 'telephone', label: 'Numéro de téléphone', placeholder: '+216 XX XXX XXX', type: 'tel' },
    { name: 'ville', label: 'Ville', placeholder: 'Votre ville' }
  ];

  return (
    <main className="profile-page">
      <div className="profile-container">

        <header className="profile-header">
          <div>
            <p className="profile-breadcrumb">Accueil / Mon compte</p>
            <h1>Mon profil</h1>
            <p className="profile-subtitle">
              Consultez et gérez vos informations personnelles.
            </p>
          </div>
          <div className="profile-logo">🍕 Pizza Pets</div>
        </header>

        <section className="profile-card">

          <div className="profile-card-header">
            <div className="profile-avatar">
              {profile.prenom.charAt(0)}{profile.nom.charAt(0)}
            </div>

            <div className="profile-user-info">
              <h2>{profile.prenom} {profile.nom}</h2>
              <p>{profile.email}</p>
              <span className="profile-badge">Client</span>
            </div>

            {!editing && (
              <button className="edit-button" onClick={handleEdit}>
                ✎ Modifier
              </button>
            )}
          </div>

          <div className="profile-divider"></div>

          <form onSubmit={handleSave}>
            <div className="form-heading">
              <div>
                <h3>Informations personnelles</h3>
                <p>Vos informations de compte</p>
              </div>
            </div>

            <div className="profile-form-grid">
              {fields.map((field) => (
                <div className="profile-field" key={field.name}>
                  <label htmlFor={field.name}>{field.label}</label>

                  <input
                    id={field.name}
                    name={field.name}
                    type={field.type || 'text'}
                    placeholder={field.placeholder}
                    value={formData[field.name]}
                    onChange={handleChange}
                    disabled={!editing}
                    className={errors[field.name] ? 'input-error' : ''}
                  />

                  {errors[field.name] && (
                    <span className="error-message">
                      {errors[field.name]}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {message && (
              <div className="success-message">
                ✓ {message}
              </div>
            )}

            {editing && (
              <div className="profile-actions">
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
            )}
          </form>

        </section>

        <p className="profile-footer">
          © 2026 Pizza Pets. Tous droits réservés.
        </p>

      </div>
    </main>
  );
}

export default Profile;