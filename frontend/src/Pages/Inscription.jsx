
// Importation de useState pour gérer les champs du formulaire
import { useState } from 'react';

// Importation du fichier CSS
import './Inscription.css';

// Importation de la photo depuis le dossier Images
import pizzaImage from '../Images/PizzaIncrit.png';

function Inscription() {

  // Déclaration des états des champs du formulaire
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [adresse, setAdresse] = useState('');
  const [ville, setVille] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');

  // États pour afficher les messages de résultat
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  // Fonction exécutée lors de l'envoi du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage('');
    setMessageType('');

    // Vérification de la correspondance des mots de passe
    if (password !== confirmation) {
      setMessage('Les mots de passe ne correspondent pas.');
      setMessageType('error');
      return;
    }

    try {
      // Envoi des informations vers le backend Spring Boot
      const response = await fetch(
        'http://localhost:8080/api/auth/register',
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
          },

          // Conversion des données en JSON
          body: JSON.stringify({
            nom,
            prenom,
            adresse,
            ville,
            email,
            password,
          }),
        }
      );

      // Récupération de la réponse du serveur
      const data = await response.text();

      // Vérification du résultat de l'inscription
      if (response.ok) {

        setMessage('Compte créé avec succès !');
        setMessageType('success');

        // Réinitialisation des champs après inscription
        setNom('');
        setPrenom('');
        setAdresse('');
        setVille('');
        setEmail('');
        setPassword('');
        setConfirmation('');

      } else {

        // Affichage du message d'erreur du serveur
        setMessage(data || 'Une erreur est survenue.');
        setMessageType('error');
      }

    } catch (error) {

      // Gestion des erreurs de connexion avec le backend
      setMessage('Impossible de contacter le serveur.');
      setMessageType('error');
    }
  };

  return (
    // Conteneur principal de la page
    <div className="inscription-container">

      {/* Organisation de la page en deux parties */}
      <div className="inscription-layout">

        {/* ==============================
             PARTIE GAUCHE : PRÉSENTATION
        ============================== */}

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

            <div className="visual-line"></div>

            <h2>Le goût du bonheur !</h2>

            <p>
              Des pizzas délicieuses,
              <br />
              préparées avec passion.
            </p>

          </div>

        </section>

        {/* ==============================
             PARTIE DROITE : FORMULAIRE
        ============================== */}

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

            {/* Affichage du message de succès ou d'erreur */}
            {message && (
              <p className={`form-message ${messageType}`}>
                {message}
              </p>
            )}

          </form>

          {/* Lien vers la page de connexion */}
          <p className="login-link">
            Déjà un compte ?
            <a href="#"> Se connecter</a>
          </p>

        </section>

      </div>

    </div>
  );
}

// Exportation du composant pour son utilisation dans l'application
export default Inscription;
