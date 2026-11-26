
import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  return (
    <div className="home-container">
      <div className="home-content">
        <h1>Bienvenue chez Pizza Pete's !</h1>
        <p>Connectez-vous ou créez votre compte pour continuer.</p>

        <div className="home-buttons">
          <Link to="/register" className="home-button register-button">
            Inscription
          </Link>

          <Link to="/login" className="home-button login-button">
            Connexion
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Home;
