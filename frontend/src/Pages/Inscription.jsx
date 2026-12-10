
import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Inscription.css';
import pizzaImage from '../Images/PizzaIncrit.png';

function Inscription() {
  // États des champs du formulaire
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [adresse, setAdresse] = useState('');
  const [ville, setVille] = useState('');
  const [telephone, setTelephone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');

  // États des messages
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  // Fonction pour afficher un message
  const afficherMessage = (texte, type = 'error') => {
    setMessage(texte);
    setMessageType(type);
  };

  // Fonction exécutée lors de l'envoi du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage('');
    setMessageType('');

    // Vérification des champs obligatoires
    if (
      !nom.trim() ||
      !prenom.trim() ||
      !adresse.trim() ||
      !ville.trim() ||
      !telephone.trim() ||
      !email.trim() ||
      !password ||
      !confirmation
    ) {
      afficherMessage('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    // Vérification de la longueur du mot de passe
    if (password.length < 8) {
      afficherMessage('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }

    // Vérification de la présence d'une lettre
    if (!/[a-zA-Z]/.test(password)) {
      afficherMessage('Le mot de passe doit contenir au moins une lettre.');
      return;
    }

    // Vérification de la présence d'un chiffre
    if (!/[0-9]/.test(password)) {
      afficherMessage('Le mot de passe doit contenir au moins un chiffre.');
      return;
    }

    // Vérification de la confirmation du mot de passe
    if (password !== confirmation) {
      afficherMessage('Les mots de passe ne correspondent pas.');
      return;
    }

    // Vérification du numéro de téléphone tunisien
    const telephoneNettoye = telephone.replace(/[\s.-]/g, '');
    const telephoneValide = /^(?:\+216)?[0-9]{8}$/;

    if (!telephoneValide.test(telephoneNettoye)) {
      afficherMessage('Veuillez saisir un numéro valide de 8 chiffres.');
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
          body: JSON.stringify({
            nom: nom.trim(),
            prenom: prenom.trim(),
            adresse: adresse.trim(),
            ville: ville.trim(),
            telephone: telephoneNettoye,
            email: email.trim(),
            password,
          }),
        }
      );

      // Récupération de la réponse du serveur
      const data = await response.text();

      if (response.ok) {
        afficherMessage('Compte créé avec succès !', 'success');

        // Réinitialisation des champs après inscription
        setNom('');
        setPrenom('');
        setAdresse('');
        setVille('');
        setTelephone('');
        setEmail('');
        setPassword('');
        setConfirmation('');
      } else {
        afficherMessage(
          data || 'Une erreur est survenue lors de la création du compte.'
        );
      }
    } catch {
      afficherMessage('Impossible de contacter le serveur. Vérifiez votre connexion.');
    }
  };

  return (
    <div className="inscription-page">

      {/* HEADER */}
      <header className="inscription-header">
        <img
          src="/Logo.jpg"
          alt="Logo Pizza Pete's"
          className="inscription-logo"
        />

        <Link to="/" className="inscription-home-link">
          Accueil
        </Link>
      </header>

      {/* CONTENU PRINCIPAL */}
      <main className="inscription-container">
        <div className="inscription-layout">

          {/* PARTIE GAUCHE : PRÉSENTATION */}
          <section
            className="inscription-visual"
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

          {/* PARTIE DROITE : FORMULAIRE */}
          <section className="inscription-card">
            <div className="form-header">
              <h2>Créer un compte</h2>

              <p>
                Rejoignez-nous et profitez de nos délicieuses pizzas !
              </p>

              <div className="form-line"></div>
            </div>

            {/* FORMULAIRE D'INSCRIPTION */}
            <form onSubmit={handleSubmit}>

              {/* Nom */}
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

              {/* Prénom */}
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

              {/* Adresse */}
              <div className="form-group">
                <label htmlFor="adresse">Adresse</label>
                <input
                  id="adresse"
                  type="text"
                  value={adresse}
                  onChange={(e) => setAdresse(e.target.value)}
                  placeholder="Entrez votre adresse"
                  required
                />
              </div>

              {/* Ville */}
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

              {/* Téléphone */}
              <div className="form-group">
                <label htmlFor="telephone">Téléphone</label>
                <input
                  id="telephone"
                  type="tel"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  placeholder="Exemple : +216 12 345 678"
                  autoComplete="tel"
                  required
                />
              </div>

              {/* Adresse e-mail */}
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

              {/* Mot de passe */}
              <div className="form-group">
                <label htmlFor="password">Mot de passe</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 caractères, une lettre et un chiffre"
                  autoComplete="new-password"
                  required
                />
              </div>

              {/* Confirmation du mot de passe */}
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
                  autoComplete="new-password"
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

              {/* Messages de succès ou d'erreur */}
              {message && (
                <p
                  className={`form-message ${messageType}`}
                  role="alert"
                  aria-live="polite"
                >
                  {message}
                </p>
              )}
            </form>

            {/* Lien vers la connexion */}
            <p className="login-link">
              Déjà un compte ?
              <Link to="/login"> Se connecter</Link>
            </p>
          </section>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="inscription-footer">
        <p>
          © {new Date().getFullYear()} Pizza Pete's - Tous droits réservés.
        </p>
        <p>Contact : pizzapetes@gmail.com</p>
      </footer>
    </div>
  );
}

export default Inscription;
