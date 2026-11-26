// Importation de useState pour gérer les champs du formulaire
import { useState } from 'react';

// Importation de Link pour la navigation entre les pages
import { Link } from 'react-router-dom';

// Importation du fichier CSS pour le design de la page
import './Inscription.css';

// Importation de l'image utilisée comme arrière-plan
import pizzaImage from '../Images/PizzaIncrit.png';

function Inscription() {

  // Déclaration des états des champs du formulaire
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [adresse, setAdresse] = useState('');
  const [ville, setVille] = useState('');

  // État du numéro de téléphone
  const [telephone, setTelephone] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');

  // États permettant d'afficher les messages de résultat
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  // Fonction exécutée lors de l'envoi du formulaire
  const handleSubmit = async (e) => {

    // Empêche le rechargement automatique de la page
    e.preventDefault();

    // Réinitialisation des anciens messages
    setMessage('');
    setMessageType('');

    // Vérification de la correspondance des mots de passe
    if (password !== confirmation) {
      setMessage('Les mots de passe ne correspondent pas.');
      setMessageType('error');
      return;
    }

    try {

      // Envoi des informations du formulaire vers le backend Spring Boot
      const response = await fetch(
        'http://localhost:8080/api/auth/register',
        {
          // Méthode HTTP utilisée pour l'inscription
          method: 'POST',

          // Indication que les données sont au format JSON
          headers: {
            'Content-Type': 'application/json',
          },

          // Conversion des informations du formulaire en JSON
          body: JSON.stringify({
            nom,
            prenom,
            adresse,
            ville,
            telephone,
            email,
            password,
          }),
        }
      );

      // Récupération de la réponse retournée par le serveur
      const data = await response.text();

      // Vérification du résultat de l'inscription
      if (response.ok) {

        // Affichage du message de succès
        setMessage('Compte créé avec succès !');
        setMessageType('success');

        // Réinitialisation de tous les champs après inscription
        setNom('');
        setPrenom('');
        setAdresse('');
        setVille('');
        setTelephone('');
        setEmail('');
        setPassword('');
        setConfirmation('');

      } else {

        // Affichage du message d'erreur retourné par le backend
        setMessage(data || 'Une erreur est survenue.');
        setMessageType('error');
      }

    } catch {

      // Gestion des erreurs de connexion avec le serveur
      setMessage('Impossible de contacter le serveur.');
      setMessageType('error');
    }
  };

  return (

    // Conteneur principal de toute la page
    <div className="inscription-page">

      {/* =====================================
           HEADER
      ====================================== */}

      <header className="inscription-header">

        {/* Logo de la plateforme */}
        <img
          src="/Logo.jpg"
          alt="Logo Pizza Pete's"
          className="inscription-logo"
        />

        {/* Lien vers la page d'accueil */}
        <Link to="/" className="inscription-home-link">
          Accueil
        </Link>

      </header>

      {/* =====================================
           CONTENU PRINCIPAL
      ====================================== */}

      <main className="inscription-container">

        {/* Organisation de la page en deux colonnes */}
        <div className="inscription-layout">

          {/* =====================================
               PARTIE GAUCHE : PRÉSENTATION
          ====================================== */}

          <section
            className="inscription-visual"

            // Application de l'image comme arrière-plan
            style={{
              backgroundImage: `
                linear-gradient(
                  rgba(100, 0, 0, 0.35),
                  rgba(100, 0, 0, 0.35)
                ),
                url(${pizzaImage})
              `,
            }}
          >

            {/* Texte de présentation de la pizzeria */}
            <div className="visual-content">

              <h1>Pizza Pete's</h1>

              {/* Ligne décorative */}
              <div className="visual-line"></div>

              <h2>Le goût du bonheur !</h2>

              <p>
                Des pizzas délicieuses,
                <br />
                préparées avec passion.
              </p>

            </div>

          </section>

          {/* =====================================
               PARTIE DROITE : FORMULAIRE
          ====================================== */}

          <section className="inscription-card">

            {/* Titre et description du formulaire */}
            <div className="form-header">

              <h2>Créer un compte</h2>

              <p>
                Rejoignez-nous et profitez de nos délicieuses pizzas !
              </p>

              <div className="form-line"></div>

            </div>

            {/* Formulaire d'inscription */}
            <form onSubmit={handleSubmit}>

              {/* Champ Nom */}
              <div className="form-group">

                <label htmlFor="nom">Nom</label>

                <input
                  id="nom"
                  type="text"
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  placeholder="Entrez votre nom"
                  required
                />

              </div>

              {/* Champ Prénom */}
              <div className="form-group">

                <label htmlFor="prenom">Prénom</label>

                <input
                  id="prenom"
                  type="text"
                  value={prenom}
                  onChange={(e) => setPrenom(e.target.value)}
                  placeholder="Entrez votre prénom"
                  required
                />

              </div>

              {/* Champ Adresse */}
              <div className="form-group">

                <label htmlFor="adresse">Adresse</label>

                <input
                  id="adresse"
                  type="text"
                  value={adresse}
                  onChange={(e) => setAdresse(e.target.value)}
                  placeholder="Entrez votre adresse"
                />

              </div>

              {/* Champ Ville avec suggestions et saisie libre */}
              <div className="form-group">

                <label htmlFor="ville">Ville</label>

                <input
                  id="ville"
                  type="text"
                  list="villes"
                  value={ville}
                  onChange={(e) => setVille(e.target.value)}
                  placeholder="Choisissez ou écrivez votre ville"
                  required
                />

                {/* Liste des villes proposées */}
                <datalist id="villes">
                  <option value="Tunis" />
                  <option value="Ariana" />
                  <option value="Bizerte" />
                  <option value="Sfax" />
                  <option value="Sousse" />
                  <option value="Nabeul" />
                  <option value="Monastir" />
                </datalist>

              </div>

              {/* Champ Téléphone */}
              <div className="form-group">

                <label htmlFor="telephone">Téléphone</label>

                <input
                  id="telephone"
                  type="tel"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  placeholder="Exemple : +216 12 345 678"
                  autoComplete="tel"
                />

              </div>

              {/* Champ Adresse e-mail */}
              <div className="form-group">

                <label htmlFor="email">Adresse e-mail</label>

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemple@email.com"
                  required
                />

              </div>

              {/* Champ Mot de passe */}
              <div className="form-group">

                <label htmlFor="password">Mot de passe</label>

                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Entrez votre mot de passe"
                  required
                />

              </div>

              {/* Champ Confirmation du mot de passe */}
              <div className="form-group">

                <label htmlFor="confirmation">
                  Confirmer le mot de passe
                </label>

                <input
                  id="confirmation"
                  type="password"
                  value={confirmation}
                  onChange={(e) => setConfirmation(e.target.value)}
                  placeholder="Confirmez votre mot de passe"
                  required
                />

              </div>

              {/* Bouton de création du compte */}
              <button
                type="submit"
                className="inscription-button"
              >
                Créer mon compte
              </button>

              {/* Affichage des messages de succès ou d'erreur */}
              {message && (
                <p className={`form-message ${messageType}`}>
                  {message}
                </p>
              )}

            </form>

            {/* Lien vers la page de connexion */}
            <p className="login-link">
              Déjà un compte ?
              <Link to="/login"> Se connecter</Link>
            </p>

          </section>

        </div>

      </main>

      {/* =====================================
           FOOTER
      ====================================== */}

      <footer className="inscription-footer">

        <p>© 2026 Pizza Pete's - Tous droits réservés.</p>

        <p>Contact : pizzapetes@gmail.com</p>

      </footer>

    </div>
  );
}

// Exportation du composant pour son utilisation dans App.jsx
export default Inscription;