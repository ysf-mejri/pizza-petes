import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './Inscription.css';

import inscriptionImage from '../Images/PizzaIncrit (2).png';
import basil from '../Images/basil.png';
import tomatoSlice from '../Images/tomato-slice.png';
import olive from '../Images/olive.png';
import mushroom from '../Images/mushroom.png';
import pepperoni from '../Images/pepperoni.png';
import scooter from '../Images/scooter.png';

// Ingrédients qui flottent sur la photo.
// size = largeur en px, depth = intensité du parallax (plus grand = plus proche)
const FLOATERS = [
  { src: tomatoSlice, left: '80%', top: '6%',  size: 70, depth: 0.7, dur: 7,   delay: -1 },
  { src: olive,       left: '8%',  top: '38%', size: 40, depth: 0.3, dur: 6,   delay: -3 },
  { src: basil,       left: '85%', top: '32%', size: 80, depth: 0.9, dur: 8,   delay: -4 },
  { src: mushroom,    left: '5%',  top: '60%', size: 60, depth: 0.5, dur: 7.5, delay: -5 },
  { src: pepperoni,   left: '84%', top: '60%', size: 60, depth: 0.6, dur: 9,   delay: -2 },
];

// Icône œil (ouvert ou barré)
function EyeIcon({ off }) {
  return off ? (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a19.77 19.77 0 0 1 5.06-5.94M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 7 11 7a19.86 19.86 0 0 1-3.17 4.19M14.12 14.12a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function Inscription() {
  const visualRef = useRef(null);

  // États des champs du formulaire
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [adresse, setAdresse] = useState('');
  const [ville, setVille] = useState('');
  const [telephone, setTelephone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');

  // Affichage des mots de passe (œil)
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Chargement pendant l'envoi
  const [loading, setLoading] = useState(false);

  // États des messages
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [messageId, setMessageId] = useState(0); // pour rejouer l'animation du message

  // Règles du mot de passe (affichées en direct)
  const passwordRules = [
    { ok: password.length >= 8, label: '8 caractères minimum' },
    { ok: /[a-zA-Z]/.test(password), label: 'Une lettre' },
    { ok: /[0-9]/.test(password), label: 'Un chiffre' },
  ];
  const passwordsMatch = confirmation !== '' && password === confirmation;

  // Fonction pour afficher un message
  const afficherMessage = (texte, type = 'error') => {
    setMessage(texte);
    setMessageType(type);
    setMessageId((n) => n + 1);
  };

  // Parallax : les ingrédients suivent légèrement la souris
  const handleVisualMove = (e) => {
    const el = visualRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    el.style.setProperty('--mx', x.toFixed(3));
    el.style.setProperty('--my', y.toFixed(3));
  };

  const handleVisualLeave = () => {
    const el = visualRef.current;
    if (!el) return;
    el.style.setProperty('--mx', '0');
    el.style.setProperty('--my', '0');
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
      setLoading(true);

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
    } finally {
      setLoading(false);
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

          {/* PARTIE GAUCHE : PHOTO + ANIMATIONS */}
          <section
            className="inscription-visual"
            ref={visualRef}
            onMouseMove={handleVisualMove}
            onMouseLeave={handleVisualLeave}
          >
            {/* Photo qui zoome lentement */}
            <div
              className="inscription-visual-bg"
              style={{ backgroundImage: `url("${inscriptionImage}")` }}
            />
            <div className="inscription-visual-shade" />

            {/* Ingrédients qui flottent (parallax) */}
            <div className="inscription-floaters" aria-hidden="true">
              {FLOATERS.map((f, i) => (
                <div
                  key={i}
                  className="inscription-floater"
                  style={{
                    left: f.left,
                    top: f.top,
                    width: f.size,
                    '--depth': f.depth,
                  }}
                >
                  <img
                    src={f.src}
                    alt=""
                    style={{
                      animationDuration: `${f.dur}s`,
                      animationDelay: `${f.delay}s`,
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="inscription-visual-text">
              <h2>Le goût du bonheur !</h2>
              <p>
                Des pizzas délicieuses,
                <br />
                préparées avec passion.
              </p>
            </div>

            {/* Le livreur traverse la photo */}
            <div className="inscription-scooter" aria-hidden="true">
              <img src={scooter} alt="" />
            </div>
          </section>

          {/* PARTIE DROITE : FORMULAIRE */}
          <section className="inscription-card">
            <div className="inscription-heading">
              <h1>Créer un compte</h1>
              <p>
                Rejoignez-nous et profitez de nos délicieuses pizzas !
              </p>
            </div>

            {/* FORMULAIRE D'INSCRIPTION */}
            <form onSubmit={handleSubmit} className="inscription-form">

              {/* Nom + Prénom */}
              <div className="inscription-row">
                <div className="inscription-field">
                  <label htmlFor="nom">Nom</label>
                  <input
                    id="nom"
                    type="text"
                    className="inscription-input"
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                    placeholder="Entrez votre nom"
                    required
                  />
                </div>

                <div className="inscription-field">
                  <label htmlFor="prenom">Prénom</label>
                  <input
                    id="prenom"
                    type="text"
                    className="inscription-input"
                    value={prenom}
                    onChange={(e) => setPrenom(e.target.value)}
                    placeholder="Entrez votre prénom"
                    required
                  />
                </div>
              </div>

              {/* Adresse */}
              <div className="inscription-field">
                <label htmlFor="adresse">Adresse</label>
                <input
                  id="adresse"
                  type="text"
                  className="inscription-input"
                  value={adresse}
                  onChange={(e) => setAdresse(e.target.value)}
                  placeholder="Entrez votre adresse"
                  required
                />
              </div>

              {/* Ville + Téléphone */}
              <div className="inscription-row">
                <div className="inscription-field">
                  <label htmlFor="ville">Ville</label>
                  <input
                    id="ville"
                    type="text"
                    className="inscription-input"
                    list="villes"
                    value={ville}
                    onChange={(e) => setVille(e.target.value)}
                    placeholder="Choisissez votre ville"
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

                <div className="inscription-field">
                  <label htmlFor="telephone">Téléphone</label>
                  <input
                    id="telephone"
                    type="tel"
                    className="inscription-input"
                    value={telephone}
                    onChange={(e) => setTelephone(e.target.value)}
                    placeholder="+216 12 345 678"
                    autoComplete="tel"
                    required
                  />
                </div>
              </div>

              {/* Adresse e-mail */}
              <div className="inscription-field">
                <label htmlFor="email">Adresse e-mail</label>
                <input
                  id="email"
                  type="email"
                  className="inscription-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemple@email.com"
                  required
                />
              </div>

              {/* Mot de passe + Confirmation */}
              <div className="inscription-row">
                <div className="inscription-field">
                  <label htmlFor="password">Mot de passe</label>
                  <div className="inscription-password">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      className="inscription-input"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Créez un mot de passe"
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      className="inscription-eye"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword
                          ? 'Masquer le mot de passe'
                          : 'Afficher le mot de passe'
                      }
                      aria-pressed={showPassword}
                    >
                      <EyeIcon off={showPassword} />
                    </button>
                  </div>
                </div>

                <div className="inscription-field">
                  <label htmlFor="confirmation">Confirmer le mot de passe</label>
                  <div className="inscription-password">
                    <input
                      id="confirmation"
                      type={showConfirmation ? 'text' : 'password'}
                      className="inscription-input"
                      value={confirmation}
                      onChange={(e) => setConfirmation(e.target.value)}
                      placeholder="Confirmez votre mot de passe"
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      className="inscription-eye"
                      onClick={() => setShowConfirmation(!showConfirmation)}
                      aria-label={
                        showConfirmation
                          ? 'Masquer la confirmation'
                          : 'Afficher la confirmation'
                      }
                      aria-pressed={showConfirmation}
                    >
                      <EyeIcon off={showConfirmation} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Règles du mot de passe en direct */}
              <ul className="inscription-rules" aria-label="Règles du mot de passe">
                {passwordRules.map((rule) => (
                  <li
                    key={rule.label}
                    className={`inscription-rule ${rule.ok ? 'is-ok' : ''}`}
                  >
                    {rule.ok ? '✓' : '○'} {rule.label}
                  </li>
                ))}
                {passwordsMatch && (
                  <li className="inscription-rule is-ok">
                    ✓ Les mots de passe correspondent
                  </li>
                )}
              </ul>

              {/* Bouton de création du compte */}
              <button
                type="submit"
                className="inscription-submit"
                disabled={loading}
              >
                {loading && (
                  <span className="inscription-spinner" aria-hidden="true" />
                )}
                {loading ? 'Création en cours...' : 'Créer mon compte'}
              </button>

              {/* Messages de succès ou d'erreur */}
              {message && (
                <p
                  key={messageId}
                  className={`inscription-message ${messageType}`}
                  role="alert"
                  aria-live="polite"
                >
                  {message}
                </p>
              )}
            </form>

            {/* Lien vers la connexion */}
            <p className="inscription-login-link">
              Déjà un compte ?
              <Link to="/login"> Se connecter</Link>
            </p>
          </section>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="inscription-footer">
        <p>© {new Date().getFullYear()} Pizza Pete's - Tous droits réservés.</p>
        <a href="mailto:pizzapetes@gmail.com">pizzapetes@gmail.com</a>
      </footer>
    </div>
  );
}

export default Inscription;
