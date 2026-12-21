
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Profil.css';

function Profil() {
  const navigate = useNavigate();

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

  // Messages de résultat
  const [message, setMessage] = useState('');

  // États de chargement
  const [chargement, setChargement] = useState(true);
  const [enregistrement, setEnregistrement] = useState(false);

  // Gestion de l'expiration de la session
  const gererSessionExpiree = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');

    sessionStorage.setItem(
      'welcomeToast',
      'Votre session a expiré. Veuillez vous reconnecter.'
    );

    navigate('/login', { replace: true });
  };

  // ==========================================
  // RECUPERATION DU PROFIL DEPUIS LE BACKEND
  // ==========================================

  useEffect(() => {
    const chargerProfil = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        setChargement(false);
        gererSessionExpiree();
        return;
      }

      try {
        const response = await fetch(
          'http://localhost:8080/api/auth/profil',
          {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        if (response.status === 401) {
          gererSessionExpiree();
          return;
        }

        if (!response.ok) {
          throw new Error('Impossible de récupérer votre profil.');
        }

        const donnees = await response.json();

        setProfil(donnees);
        setFormData(donnees);

      } catch (error) {
        setMessage(error.message);

      } finally {
        setChargement(false);
      }
    };

    chargerProfil();
  }, []);

  // ==========================================
  // MODIFICATION DES CHAMPS
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((ancienFormData) => ({
      ...ancienFormData,
      [name]: value
    }));

    setMessage('');
  };

  // ==========================================
  // ACTIVATION DU MODE MODIFICATION
  // ==========================================

  const handleModifier = () => {
    setFormData({ ...profil });
    setMessage('');
    setModeModification(true);
  };

  // ==========================================
  // ENREGISTREMENT DU PROFIL DANS POSTGRESQL
  // ==========================================

  const handleEnregistrer = async (e) => {
    e.preventDefault();

    // Vérification du nom
    if (!formData.nom.trim()) {
      setMessage('Veuillez saisir votre nom.');
      return;
    }

    // Vérification du prénom
    if (!formData.prenom.trim()) {
      setMessage('Veuillez saisir votre prénom.');
      return;
    }

    // Vérification du numéro de téléphone
    const telephone = formData.telephone.trim();

    if (telephone && !/^\d{8}$/.test(telephone)) {
      setMessage('Le numéro de téléphone doit contenir exactement 8 chiffres.');
      return;
    }

    // Récupération du token JWT
    const token = localStorage.getItem('token');

    if (!token) {
      gererSessionExpiree();
      return;
    }

    // Préparation des informations à envoyer
    const profilModifie = {
      nom: formData.nom.trim(),
      prenom: formData.prenom.trim(),
      telephone: telephone,
      adresse: formData.adresse.trim(),
      ville: formData.ville.trim()
    };

    try {
      setEnregistrement(true);
      setMessage('');

      const response = await fetch(
        'http://localhost:8080/api/auth/profil',
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(profilModifie)
        }
      );

      if (response.status === 401) {
        gererSessionExpiree();
        return;
      }

      if (!response.ok) {
        const erreur = await response.text();

        throw new Error(
          erreur || 'Erreur lors de la modification du profil.'
        );
      }

      // Récupération des données actualisées depuis le backend
      const donnees = await response.json();

      // Mise à jour du profil affiché
      setProfil(donnees);
      setFormData(donnees);

      // Fermeture du mode modification
      setModeModification(false);

      setMessage('Votre profil a été modifié avec succès !');

    } catch (error) {
      setMessage(error.message);

    } finally {
      setEnregistrement(false);
    }
  };

  // ==========================================
  // ANNULATION DES MODIFICATIONS
  // ==========================================

  const handleAnnuler = () => {
    setFormData({ ...profil });
    setModeModification(false);
    setMessage('');
  };

  return (
    <main className="profil-page">

      {/* HEADER : LOGO ET PRÉSENTATION */}
      <header className="profil-header">

        <div className="profil-brand">

          <div className="profil-logo-slot">
            <img
              src="/Logo.jpg"
              alt="Logo Pizza Pete's"
              className="profil-logo-image"
            />
          </div>

          <div className="profil-brand-text">
            <h3>Une envie ? Une pizza !</h3>

            <p>
              Pizza Pete's, votre rendez-vous gourmand
            </p>

            <span>Espace client</span>
          </div>

        </div>

        {/* Bouton Mon compte */}
        <Link to="/client" className="profil-account-label">
          Mon compte
        </Link>

      </header>

      {/* INTRODUCTION DE LA PAGE */}
      <section className="profil-intro">

        <span className="profil-eyebrow">
          ESPACE CLIENT
        </span>

        <h1>Mon profil</h1>

        <p>
          Retrouvez et consultez vos informations personnelles.
        </p>

      </section>

      {/* CONTENU PRINCIPAL : DEUX CARTES */}
      <section className="profil-content">

        {/* CARTE GAUCHE : BIENVENUE */}
        <aside className="profil-summary">

          <div className="profil-summary-brand">
            Pizza Pete's
          </div>

          <div className="profil-summary-line"></div>

          <h2>Bienvenue !</h2>

          <h3>Mon espace client</h3>

          <p>
            Ravis de vous retrouver chez Pizza Pete's.
            Consultez vos informations personnelles
            et gardez votre profil à jour.
          </p>

          <span className="profil-role">
            Client
          </span>

        </aside>

        {/* CARTE DROITE : INFORMATIONS */}
        <section className="profil-details">

          <div className="profil-details-header">

            <div>
              <h2>Informations personnelles</h2>

              <p>
                Consultez et gérez les informations de votre compte.
              </p>
            </div>

            {/* Bouton de modification */}
            {!modeModification && !chargement && (
              <button
                type="button"
                className="profil-edit-button"
                onClick={handleModifier}
                disabled={chargement || !profil.email}
              >
                Modifier mes informations
              </button>
            )}

          </div>

          {/* Message de chargement */}
          {chargement && (
            <p>Chargement de votre profil...</p>
          )}

          {/* Formulaire des informations personnelles */}
          {!chargement && (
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
                      value={formData.nom || ''}
                      onChange={handleChange}
                      placeholder="Entrez votre nom"
                      required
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
                      value={formData.prenom || ''}
                      onChange={handleChange}
                      placeholder="Entrez votre prénom"
                      required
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
                      value={formData.email || ''}
                      readOnly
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
                      value={formData.telephone || ''}
                      onChange={handleChange}
                      placeholder="Entrez votre téléphone"
                      maxLength={8}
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
                      value={formData.adresse || ''}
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
                      value={formData.ville || ''}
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
                    disabled={enregistrement}
                  >
                    {enregistrement ? 'Enregistrement...' : 'Enregistrer'}
                  </button>

                  <button
                    type="button"
                    className="profil-cancel-button"
                    onClick={handleAnnuler}
                    disabled={enregistrement}
                  >
                    Annuler
                  </button>

                </div>
              )}

            </form>
          )}

          {/* Message informatif */}
          <div className="profil-information">
            <p>
              Vos informations personnelles sont associées
              à votre compte client Pizza Pete's.
            </p>
          </div>

          {/* Affichage du message de résultat */}
          {message && (
            <p className="profil-message" role="status">
              {message}
            </p>
          )}

        </section>

      </section>

      {/* PIED DE PAGE */}
      <footer className="profil-footer">
        Pizza Pete's - Tous droits réservés
      </footer>

    </main>
  );
}

export default Profil;
