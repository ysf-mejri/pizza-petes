
import React from "react";
import { NavLink, Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import "./ClientPageHeader.css";

function ClientPageHeader() {
  return (
    <header className="client-page-header">

      <div className="client-page-header-logo">
        <img src="/Logo.jpg" alt="Logo Pizza Pete's" />
      </div>

      <nav className="client-page-nav">
        <NavLink to="/client" end>Accueil</NavLink>
        <NavLink to="/client/menu">Menu</NavLink>
        <NavLink to="/client/suggestions">Suggestions</NavLink>
        <NavLink to="/client/favoris">Favoris</NavLink>
        <NavLink to="/client/historique">Mes commandes</NavLink>
      </nav>

      <NavLink to="/panier" className="menu-cart-link">
      <ShoppingCart size={20} />
        Panier
      <span className="menu-cart-count">0</span>
    </NavLink>
    </header>
  );
}

export default ClientPageHeader;
