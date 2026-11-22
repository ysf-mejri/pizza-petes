
// Importation de useState pour gérer les modifications du profil
import { useState } from 'react';

// Importation du fichier CSS
import './Profil.css';

function Profil() {

  // Informations personnelles du client
  const [profil, setProfil] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    adresse: '',
    ville: ''
  });

  // État permettant d'activer ou désactiver la modification
  const [modeModification, setModeModification] = useState(false);

  // Informations temporaires du formulaire
  const [formData, setFormData] = useState(profil);

  // Message de résultat
  const [message, setMessage] = useState('');

  // Fonction exécutée lors de la modification d'un champ
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Fonction permettant d'activer le mode modification
  const handleModifier = () => {
    setFormData(profil);
    setMessage('');
    setModeModification(true);
  };

  // Fonction permettant d'enregistrer les modifications localement
  const handleEnregistrer = (e) => {
    e.preventDefault();

    setProfil(formData);
    setModeModification(false);

    setMessage('Modifications appliquées à l’affichage.');
  };

  // Fonction permettant d'annuler les modifications
  const handleAnnuler = () => {
    setFormData(profil);
    setModeModification(false);
    setMessage('');
  };

  return (

    // Conteneur principal de la page
    <main className="profil-page">

      {/* =====================================
          HEADER : LOGO ET PRÉSENTATION
      ====================================== */}

      <header className="profil-header">

        {/* Partie gauche : grand logo et présentation */}
        <div className="profil-brand">

          {/* Emplacement du logo Pizza Pete's */}
          <div className="profil-logo-slot">

            <img
              src="/Logo.jpg"
              alt="Logo Pizza Pete's"
              className="profil-logo-image"
            />

          </div>

          {/* Slogan et présentation de la pizzeria */}
          <div className="profil-brand-text">

            <h3>Une envie ? Une pizza !</h3>

            <p>
              Pizza Pete's, votre rendez-vous gourmand
            </p>

            <span>Espace client</span>

          </div>

        </div>

        {/* Partie droite : Mon compte */}
        <span className="profil-account-label">
          Mon compte
        </span>

      </header>

      {/* =====================================
          INTRODUCTION DE LA PAGE
      ====================================== */}

      <section className="profil-intro">

        <span className="profil-eyebrow">
          ESPACE CLIENT
        </span>

        <h1>Mon profil</h1>

        <p>
          Retrouvez et consultez vos informations personnelles.
        </p>

      </section>

      {/* =====================================
          CONTENU PRINCIPAL : DEUX CARTES
      ====================================== */}

      <section className="profil-content">

        {/* =====================================
            CARTE GAUCHE : BIENVENUE
        ====================================== */}

        <aside className="profil-summary">

          {/* Nom de la pizzeria dans la carte */}
          <div className="profil-summary-brand">
            Pizza Pete's
          </div>

          {/* Ligne décorative orange */}
          <div className="profil-summary-line"></div>

          <h2>Bienvenue !</h2>

          <h3>Mon espace client</h3>

          <p>
            Ravis de vous retrouver chez Pizza Pete's.
            Consultez vos informations personnelles
            et gardez votre profil à jour.
          </p>

          {/* Rôle du client */}
          <span className="profil-role">
            Client
          </span>

        </aside>

        {/* =====================================
            CARTE DROITE : INFORMATIONS
        ====================================== */}

        <section className="profil-details">

          {/* En-tête des informations personnelles */}
          <div className="profil-details-header">

            <div>
              <h2>Informations personnelles</h2>

              <p>
                Consultez et gérez les informations de votre compte.
              </p>
            </div>

            {/* Bouton de modification */}
            {!modeModification && (
              <button
                type="button"
                className="profil-edit-button"
                onClick={handleModifier}
              >
                Modifier mes informations
              </button>
            )}

          </div>

          {/* Formulaire des informations personnelles */}
          <form onSubmit={handleEnregistrer}>

            <div className="profil-info-grid">

              {/* Champ Nom */}
              <div className="profil-info-item">

                <label htmlFor="nom">Nom</label>

                {modeModification ? (
                  <input
                    id="nom"
                    type="text"
                    name="nom"
                    value={formData.nom}
                    onChange={handleChange}
                    placeholder="Entrez votre nom"
                  />
                ) : (
                  <p>{profil.nom || '—'}</p>
                )}

              </div>

              {/* Champ Prénom */}
              <div className="profil-info-item">

                <label htmlFor="prenom">Prénom</label>

                {modeModification ? (
                  <input
                    id="prenom"
                    type="text"
                    name="prenom"
                    value={formData.prenom}
                    onChange={handleChange}
                    placeholder="Entrez votre prénom"
                  />
                ) : (
                  <p>{profil.prenom || '—'}</p>
                )}

              </div>

              {/* Champ Adresse e-mail */}
              <div className="profil-info-item">

                <label htmlFor="email">Adresse e-mail</label>

                {modeModification ? (
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Entrez votre e-mail"
                  />
                ) : (
                  <p>{profil.email || '—'}</p>
                )}

              </div>

              {/* Champ Téléphone */}
              <div className="profil-info-item">

                <label htmlFor="telephone">Téléphone</label>

                {modeModification ? (
                  <input
                    id="telephone"
                    type="tel"
                    name="telephone"
                    value={formData.telephone}
                    onChange={handleChange}
                    placeholder="Entrez votre téléphone"
                  />
                ) : (
                  <p>{profil.telephone || '—'}</p>
                )}

              </div>

              {/* Champ Adresse */}
              <div className="profil-info-item">

                <label htmlFor="adresse">Adresse</label>

                {modeModification ? (
                  <input
                    id="adresse"
                    type="text"
                    name="adresse"
                    value={formData.adresse}
                    onChange={handleChange}
                    placeholder="Entrez votre adresse"
                  />
                ) : (
                  <p>{profil.adresse || '—'}</p>
                )}

              </div>

              {/* Champ Ville */}
              <div className="profil-info-item">

                <label htmlFor="ville">Ville</label>

                {modeModification ? (
                  <input
                    id="ville"
                    type="text"
                    name="ville"
                    value={formData.ville}
                    onChange={handleChange}
                    placeholder="Entrez votre ville"
                  />
                ) : (
                  <p>{profil.ville || '—'}</p>
                )}

              </div>

            </div>

            {/* Boutons Enregistrer et Annuler */}
            {modeModification && (
              <div className="profil-actions">

                <button
                  type="submit"
                  className="profil-save-button"
                >
                  Enregistrer
                </button>

                <button
                  type="button"
                  className="profil-cancel-button"
                  onClick={handleAnnuler}
                >
                  Annuler
                </button>

              </div>
            )}

          </form>

          {/* Message informatif */}
          <div className="profil-information">
            <p>
              Vos informations personnelles sont associées
              à votre compte client Pizza Pete's.
            </p>
          </div>

          {/* Affichage du message de résultat */}
          {message && (
            <p className="profil-message">
              {message}
            </p>
          )}

        </section>

      </section>

      {/* =====================================
          PIED DE PAGE
      ====================================== */}

      <footer className="profil-footer">
        Pizza Pete's - Tous droits réservés
      </footer>

    </main>
  );
}

// Exportation du composant Profil
export default Profil;
