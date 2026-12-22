
import React from "react";
import { NavLink } from "react-router-dom";
import "./Header.css";

function Header() {
  return (
    <header className="main-header">
      <div className="main-header-logo">
        <img src="/Logo.jpg" alt="Logo Pizza Pete's" />
      </div>

      <nav className="main-header-nav">
        <NavLink to="/">Accueil</NavLink>
        <NavLink to="/login">Connexion</NavLink>
        <NavLink to="/inscription">Inscription</NavLink>
      </nav>
    </header>
  );
}

export default Header;

