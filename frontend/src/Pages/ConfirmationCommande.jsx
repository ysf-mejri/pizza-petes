import { useState } from 'react';
import { Link } from 'react-router-dom';
import './ConfirmationCommande.css';

function ConfirmationCommande() {
  const [modeReception, setModeReception] = useState('livraison');

  const [adresse, setAdresse] = useState('');
  const [ville, setVille] = useState('');
  const [telephone, setTelephone] = useState('');

  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');

  // Données temporaires en attendant l'intégration du panier
  const panier = [
    { id: 1, nom: 'Margherita (Grande)', quantite: 1, prix: null },
    { id: 2, nom: 'Pepperoni (Moyenne)', quantite: 2, prix: null },
    { id: 3, nom: 'Pizza surprise', quantite: 1, prix: null }
  ];

  const fraisLivraison = null;

  const handleConfirmation = (e) => {
    e.preventDefault();

    setErreur('');
    setMessage('');

    // Vérifier si le panier contient des produits
    if (!panier || panier.length === 0) {
      setErreur('Votre panier est vide. Ajoutez des pizzas avant de continuer.');
      return;
    }

    // Vérifier les quantités
    const panierInvalide = panier.some(
      (item) => !item.quantite || item.quantite <= 0
    );

    if (panierInvalide) {
      setErreur('Veuillez vérifier les quantités de vos pizzas.');
      return;
    }

    // Vérifier le mode de réception
    if (!modeReception) {
      setErreur('Veuillez choisir un mode de réception.');
      return;
    }

    // Vérifier les informations de livraison
    if (modeReception === 'livraison') {
      if (!adresse.trim() || !ville.trim() || !telephone.trim()) {
        setErreur('Veuillez remplir tous les champs de livraison.');
        return;
      }

      if (!/^[0-9]{8}$/.test(telephone.trim())) {
        setErreur('Le numéro de téléphone doit contenir 8 chiffres.');
        return;
      }
    }

    // Validation réussie, mais pas encore d'enregistrement Backend
    setMessage(
      'Les informations sont valides. La création de la commande sera intégrée avec le Backend.'
    );
  };

  return (
    <div className="confirmation-page">

      {/* NAVBAR */}
      <header className="confirmation-navbar">
        <Link to="/client" className="confirmation-logo">
          PIZZA PETE’S
        </Link>

        <nav className="confirmation-nav-links">
          <Link to="/client">Menu</Link>
          <Link to="/client">Suggestions</Link>
          <Link to="/client">Favoris</Link>
          <Link to="/client">Mes commandes</Link>
        </nav>

        <Link to="/client" className="confirmation-cart-button">
          Panier <span>{panier.reduce((total, item) => total + item.quantite, 0)}</span>
        </Link>
      </header>

      {/* CONTENU */}
      <main className="confirmation-container">

        <h1>Finaliser ma commande</h1>

        {/* ETAPES */}
        <div className="confirmation-steps">
          <span className="step completed">1 · Panier</span>
          <span className="step active">2 · Réception</span>
          <span className="step">3 · Confirmation</span>
        </div>

        <div className="confirmation-layout">

          {/* COLONNE GAUCHE */}
          <div className="confirmation-left">

            {/* MODE DE RECEPTION */}
            <section className="confirmation-card">
              <h2>Mode de réception</h2>

              <div className="reception-options">

                <button
                  type="button"
                  className={`reception-option ${
                    modeReception === 'livraison' ? 'selected' : ''
                  }`}
                  onClick={() => {
                    setModeReception('livraison');
                    setErreur('');
                    setMessage('');
                  }}
                >
                  <strong>Livraison à domicile</strong>
                  <span>Livrée à l’adresse de votre choix.</span>
                </button>

                <button
                  type="button"
                  className={`reception-option ${
                    modeReception === 'retrait' ? 'selected' : ''
                  }`}
                  onClick={() => {
                    setModeReception('retrait');
                    setErreur('');
                    setMessage('');
                  }}
                >
                  <strong>Retrait sur place</strong>
                  <span>À récupérer au restaurant.</span>
                </button>

              </div>
            </section>

            {/* ADRESSE */}
            {modeReception === 'livraison' && (
              <section className="confirmation-card address-card">
                <h2>Adresse de livraison</h2>

                <p className="address-description">
                  Pré-remplie avec les informations de votre compte.
                </p>

                <div className="confirmation-form-group">
                  <label htmlFor="adresse">Adresse</label>
                  <input
                    id="adresse"
                    type="text"
                    placeholder="Adresse du client"
                    value={adresse}
                    onChange={(e) => setAdresse(e.target.value)}
                  />
                </div>

                <div className="confirmation-form-group">
                  <label htmlFor="ville">Ville</label>
                  <input
                    id="ville"
                    type="text"
                    placeholder="Ville"
                    value={ville}
                    onChange={(e) => setVille(e.target.value)}
                  />
                </div>

                <div className="confirmation-form-group">
                  <label htmlFor="telephone">Téléphone</label>
                  <input
                    id="telephone"
                    type="tel"
                    placeholder="8 chiffres"
                    value={telephone}
                    onChange={(e) => setTelephone(e.target.value)}
                  />
                </div>

              </section>
            )}

          </div>

          {/* COLONNE DROITE */}
          <aside className="confirmation-card recap-card">

            <h2>Récapitulatif</h2>

            <div className="recap-items">
              {panier.map((item) => (
                <div className="recap-item" key={item.id}>
                  <span>
                    {item.quantite} × {item.nom}
                  </span>
                  <strong>[PRIX]</strong>
                </div>
              ))}
            </div>

            <div className="recap-delivery">
              <span>
                {modeReception === 'livraison'
                  ? 'Livraison'
                  : 'Retrait sur place'}
              </span>
              <strong>
                {modeReception === 'livraison' ? '[PRIX]' : 'Gratuit'}
              </strong>
            </div>

            <div className="recap-total">
              <h3>Total</h3>
              <strong>[PRIX] DT</strong>
            </div>

            {erreur && (
              <p className="confirmation-error">
                {erreur}
              </p>
            )}

            {message && (
              <p className="confirmation-success">
                {message}
              </p>
            )}

            <button
              type="button"
              className="confirm-order-button"
              onClick={handleConfirmation}
            >
              Confirmer la commande
            </button>

            <p className="recap-note">
              Vous pouvez encore modifier votre panier.
            </p>

          </aside>

        </div>
      </main>
    </div>
  );
}

export default ConfirmationCommande;