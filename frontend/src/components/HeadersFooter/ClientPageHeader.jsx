
import React from "react";
import { NavLink, Link } from "react-router-dom";
import { ShoppingCart, LogOut } from "lucide-react";
import "./ClientPageHeader.css";

function ClientPageHeader({ onLogout, nombreArticles = 0 }) {
  return (
    <header className="client-page-header">

      <Link
        to="/client"
        className="client-page-header-logo"
        aria-label="Retour à l'accueil client"
      >
        <img src="/Logo.jpg" alt="Logo Pizza Pete's" />
      </Link>

      <nav className="client-page-nav" aria-label="Navigation client">
        <NavLink to="/client" end>Accueil</NavLink>
        <NavLink to="/client/menu">Menu</NavLink>
        <NavLink to="/client/suggestions">Suggestions</NavLink>
        <NavLink to="/client/favoris">Favoris</NavLink>
        <NavLink to="/client/historique">Mes commandes</NavLink>
      </nav>

      <div className="client-page-actions">
        <Link to="/client/panier" className="menu-cart-link">
          <ShoppingCart size={20} />
          Panier
          <span className="menu-cart-count">{nombreArticles}</span>
        </Link>

        {onLogout && (
          <button
            type="button"
            className="client-page-logout"
            onClick={onLogout}
          >
            <LogOut size={18} />
            Déconnexion
          </button>
        )}
      </div>

    </header>
  );
}

export default ClientPageHeader;
