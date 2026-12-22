
import React from "react";
import { NavLink, Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import "./ClientPageHeader.css";

function ClientPageHeader({ nombreArticles = 0 }) {
  return (
    <header className="client-page-header">
      <div className="client-page-header-logo">
        <img src="/Logo.jpg" alt="Logo Pizza Pete's" />
      </div>

      <nav className="client-page-nav">
        <NavLink to="/menu">Menu</NavLink>
        <NavLink to="/suggestions">Suggestions</NavLink>
        <NavLink to="/favoris">Favoris</NavLink>
        <NavLink to="/commandes">Mes commandes</NavLink>
      </nav>

      <Link to="/panier" className="menu-cart-link">
        <ShoppingCart size={20} />
        Panier
        <span className="menu-cart-count">{nombreArticles}</span>
      </Link>
    </header>
  );
}

export default ClientPageHeader;
