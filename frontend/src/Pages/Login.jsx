import { useRef, useState } from "react";
import { Link } from "react-router-dom";

import "./Login.css";
import loginImage from "../Images/login-pizza.png";
import basil from "../Images/basil.png";
import tomatoSlice from "../Images/tomato-slice.png";
import olive from "../Images/olive.png";
import mushroom from "../Images/mushroom.png";
import pepperoni from "../Images/pepperoni.png";
import scooter from "../Images/scooter.png";

// Ingrédients qui flottent sur la photo.
// size = largeur en px, depth = intensité du parallax (plus grand = plus proche)
const FLOATERS = [
  { src: tomatoSlice, left: "76%", top: "8%",  size: 70, depth: 0.7, dur: 7,   delay: -1 },
  { src: basil,       left: "84%", top: "30%", size: 80, depth: 0.9, dur: 8,   delay: -4 },
  { src: mushroom,    left: "4%",  top: "48%", size: 60, depth: 0.5, dur: 7.5, delay: -5 },
  { src: pepperoni,   left: "88%", top: "55%", size: 60, depth: 0.6, dur: 9,   delay: -2 },
  { src: olive,       left: "14%", top: "30%", size: 38, depth: 0.3, dur: 6,   delay: -3 },
];

function Login() {
  const visualRef = useRef(null);

  // États des champs du formulaire
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // États des erreurs
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  // État du chargement
  const [loading, setLoading] = useState(false);

  // Validation des champs
  const validate = () => {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = "L'adresse e-mail est obligatoire.";
    } else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      newErrors.email = "Veuillez saisir une adresse e-mail valide.";
    }

    if (!password) {
      newErrors.password = "Le mot de passe est obligatoire.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Modification de l'adresse e-mail
  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    setErrors((prev) => ({ ...prev, email: "" }));
    setServerError("");
  };

  // Modification du mot de passe
  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    setErrors((prev) => ({ ...prev, password: "" }));
    setServerError("");
  };

  // Parallax : les ingrédients suivent légèrement la souris
  const handleVisualMove = (e) => {
    const el = visualRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    el.style.setProperty("--mx", x.toFixed(3));
    el.style.setProperty("--my", y.toFixed(3));
  };

  const handleVisualLeave = () => {
    const el = visualRef.current;
    if (!el) return;
    el.style.setProperty("--mx", "0");
    el.style.setProperty("--my", "0");
  };

  // Envoi du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    if (!validate()) return;

    try {
      setLoading(true);

      // Envoi des informations au backend
      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password,
        }),
      });

      // Lecture sécurisée de la réponse JSON
      const data = await response.json().catch(() => ({}));

      // Vérification de la réponse
      if (!response.ok) {
        setServerError(
          data.error || "Échec de la connexion. Veuillez réessayer."
        );
        return;
      }

      // Vérification des données reçues
      if (!data.token || !data.role) {
        setServerError("Réponse invalide du serveur. Veuillez réessayer.");
        return;
      }

      // Enregistrement du token et du rôle
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);

      // Préparer la notification après la redirection
      if (data.role === "ADMIN") {
        sessionStorage.setItem(
          "welcomeToast",
          "Bienvenue dans votre espace administrateur ! 🍕"
        );

        window.location.href = "/admin";

      } else if (data.role === "CLIENT") {
        sessionStorage.setItem(
          "welcomeToast",
          "Bienvenue dans votre espace client ! 🍕"
        );

        window.location.href = "/client";

      } else {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        setServerError("Rôle utilisateur inconnu.");
      }

    } catch {
      setServerError(
        "Impossible de contacter le serveur. Veuillez réessayer."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      {/* HEADER */}
      <header className="login-header">
        <img
          src="/Logo.jpg"
          alt="Logo Pizza Pete's"
          className="login-logo"
        />

        <Link to="/" className="login-home-link">
          Accueil
        </Link>
      </header>

      {/* SECTION LOGIN */}
      <div className="login-container">
        <div className="login-layout">

          {/* PARTIE GAUCHE : PHOTO + ANIMATIONS */}
          <section
            className="login-visual"
            ref={visualRef}
            onMouseMove={handleVisualMove}
            onMouseLeave={handleVisualLeave}
          >
            {/* Photo qui zoome lentement */}
            <div
              className="login-visual-bg"
              style={{ backgroundImage: `url("${loginImage}")` }}
            />
            <div className="login-visual-shade" />

            {/* Ingrédients qui flottent (parallax) */}
            <div className="login-floaters" aria-hidden="true">
              {FLOATERS.map((f, i) => (
                <div
                  key={i}
                  className="login-floater"
                  style={{
                    left: f.left,
                    top: f.top,
                    width: f.size,
                    "--depth": f.depth,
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

            <div className="login-visual-text">
              <h2>Votre pizza préférée vous attend !</h2>
              <p>
                Commandez en quelques clics, suivez votre commande
                et retrouvez votre historique.
              </p>
            </div>

            {/* Le livreur traverse la photo */}
            <div className="login-scooter" aria-hidden="true">
              <img src={scooter} alt="" />
            </div>
          </section>

          {/* PARTIE DROITE : FORMULAIRE */}
          <section className="card login-card">

            <div className="login-heading">
              <h1>Bienvenue !</h1>
              <p>
                Connectez-vous pour profiter de vos pizzas préférées.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className={`login-form ${serverError ? "login-shake" : ""}`}
            >

              {/* ADRESSE E-MAIL */}
              <div className="form-group">
                <label htmlFor="email">Adresse e-mail</label>

                <input
                  id="email"
                  type="email"
                  className="input"
                  placeholder="Saisissez votre adresse e-mail"
                  value={email}
                  onChange={handleEmailChange}
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  required
                />

                {errors.email && (
                  <span className="error-text" role="alert">
                    {errors.email}
                  </span>
                )}
              </div>

              {/* MOT DE PASSE */}
              <div className="form-group">
                <label htmlFor="password">Mot de passe</label>

                <div className="password-wrapper">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    className="input"
                    placeholder="Saisissez votre mot de passe"
                    value={password}
                    onChange={handlePasswordChange}
                    autoComplete="current-password"
                    aria-invalid={Boolean(errors.password)}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword
                        ? "Masquer le mot de passe"
                        : "Afficher le mot de passe"
                    }
                    aria-pressed={showPassword}
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a19.77 19.77 0 0 1 5.06-5.94M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 7 11 7a19.86 19.86 0 0 1-3.17 4.19M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>

                {errors.password && (
                  <span className="error-text" role="alert">
                    {errors.password}
                  </span>
                )}
              </div>

              {/* ERREUR SERVEUR */}
              {serverError && (
                <p
                  className="error-text login-server-error"
                  role="alert"
                  aria-live="polite"
                >
                  {serverError}
                </p>
              )}

              {/* BOUTON */}
              <button
                type="submit"
                className="btn login-submit"
                disabled={loading}
              >
                {loading && <span className="login-spinner" aria-hidden="true" />}
                {loading ? "Connexion en cours..." : "Se connecter"}
              </button>

            </form>

            {/* LIEN INSCRIPTION */}
            <div className="register-link">
              <p>
                Vous n'avez pas de compte ?
                <Link to="/inscription"> Créer un compte</Link>
              </p>
            </div>

          </section>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="login-footer">
        <p>© {new Date().getFullYear()} Pizza Pete's - Tous droits réservés.</p>
        <a href="mailto:pizzapetes@gmail.com">pizzapetes@gmail.com</a>
      </footer>

    </div>
  );
}

export default Login;