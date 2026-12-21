
import React from "react";
import "./ClientHeader.css";

function ClientHeader({ onLogout }) {
  return (
    <header className="client-header">
      <div className="client-header-brand">
        <img src="/Logo.jpg" alt="Logo Pizza Pete's" />
        <h2>Espace client</h2>
      </div>

      <button
        type="button"
        className="client-logout"
        onClick={onLogout}
      >
        Déconnexion
      </button>
    </header>
  );
}

export default ClientHeader;
