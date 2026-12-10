
import { useState } from "react";
import { Link } from "react-router-dom";

import "./Login.css";
import pizzaImage from "../Images/PizzaIncrit.png";

function Login() {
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

          {/* PARTIE GAUCHE : IMAGE DE PIZZA */}
          <section
            className="login-visual"
            style={{
              backgroundImage: `linear-gradient(
                rgba(100, 0, 0, 0.35),
                rgba(100, 0, 0, 0.35)
              ), url("${pizzaImage}")`,
            }}
          >
          </section>

          {/* PARTIE DROITE : FORMULAIRE */}
          <section className="card login-card">

            <div className="login-heading">
              <h1>Pizza Pete's</h1>
              <h2>Bienvenue !</h2>
              <p>
                Connectez-vous pour profiter de vos pizzas préférées.
              </p>
            </div>

            <form onSubmit={handleSubmit}>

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
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Masquer" : "Afficher"}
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
                <p className="error-text" role="alert" aria-live="polite">
                  {serverError}
                </p>
              )}

              {/* BOUTON */}
              <button
                type="submit"
                className="btn login-submit"
                disabled={loading}
              >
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
      <footer className="home-footer">
        <p>
          © {new Date().getFullYear()} Pizza Pete's - Tous droits réservés.
        </p>
        <p>Contact : pizzapetes@gmail.com</p>
      </footer>

    </div>
  );
}

export default Login;
