
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { panierAPI, commandeAPI } from '../services/api';

import ClientPageHeader from '../components/HeadersFooter/ClientPageHeader';
import Footer from '../components/HeadersFooter/Footer';

import './ConfirmationCommande.css';

function ConfirmationCommande() {
  const [modeReception, setModeReception] = useState('livraison');

  const [adresse, setAdresse] = useState('');
  const [ville, setVille] = useState('');
  const [telephone, setTelephone] = useState('');

  const [panier, setPanier] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [confirmationEnCours, setConfirmationEnCours] = useState(false);

  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');
  const [commandeCreee, setCommandeCreee] = useState(null);

  // Charger les articles du panier
  useEffect(() => {
    const chargerPanier = async () => {
      try {
        setChargement(true);
        setErreur('');

        const articles = await panierAPI.getAll();
        setPanier(Array.isArray(articles) ? articles : []);
      } catch (error) {
        console.error('Erreur chargement panier :', error);
        setErreur('Impossible de récupérer votre panier. Veuillez réessayer.');
      } finally {
        setChargement(false);
      }
    };

    chargerPanier();
  }, []);

  // Nombre total d'articles
  const nombreArticles = panier.reduce(
    (total, item) => total + (Number(item.quantite) || 0),
    0
  );

  // Total du panier
  const totalCommande = panier.reduce(
    (total, item) => total + (Number(item.sousTotal) || 0),
    0
  );

  // Formater les prix
  const formaterPrix = (prix) => {
    if (prix === null || prix === undefined) {
      return 'Prix indisponible';
    }

    return `${Number(prix).toFixed(2)} DT`;
  };

  // Confirmer la commande
  const handleConfirmation = async (e) => {
    e.preventDefault();

    setErreur('');
    setMessage('');
    setCommandeCreee(null);

    if (chargement) {
      setErreur('Veuillez patienter pendant le chargement du panier.');
      return;
    }

    if (panier.length === 0) {
      setErreur('Votre panier est vide. Ajoutez des pizzas avant de continuer.');
      return;
    }

    const panierInvalide = panier.some(
      (item) => !item.quantite || item.quantite <= 0
    );

    if (panierInvalide) {
      setErreur('Veuillez vérifier les quantités de vos pizzas.');
      return;
    }

    if (!modeReception) {
      setErreur('Veuillez choisir un mode de réception.');
      return;
    }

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

    try {
      setConfirmationEnCours(true);

      const donneesCommande = {
        methode: modeReception === 'livraison' ? 'LIVRAISON' : 'EMPORTER',

        adresseLivraison:
          modeReception === 'livraison' ? adresse.trim() : null,

        villeLivraison:
          modeReception === 'livraison' ? ville.trim() : null,

        telephoneLivraison:
          modeReception === 'livraison' ? telephone.trim() : null,

        // Le backend récupère les articles depuis le panier connecté
        lignes: []
      };

      const resultat = await commandeAPI.creer(donneesCommande);

      setCommandeCreee(resultat);
      setMessage('Votre commande a été créée avec succès !');

      // Le backend vide automatiquement le panier après la commande
      setPanier([]);

    } catch (error) {
      console.error('Erreur création commande :', error);
      setErreur(
        error.message || 'Une erreur est survenue lors de la création de la commande.'
      );
    } finally {
      setConfirmationEnCours(false);
    }
  };

  return (
    <div className="confirmation-page">

      {/* HEADER CLIENT */}
      <ClientPageHeader nombreArticles={nombreArticles} />

      {/* CONTENU */}
      <main className="confirmation-container">

        <h1>Finaliser ma commande</h1>

        {/* ETAPES */}
        <div className="confirmation-steps">
          <span className="step completed">1 · Panier</span>
          <span className="step active">2 · Réception</span>
          <span className="step">3 · Confirmation</span>
        </div>

        {commandeCreee ? (
          <section className="confirmation-card">
            <h2>Commande confirmée !</h2>

            <p>{message}</p>

            <p>
              Numéro de commande :
              <strong> #{commandeCreee.idCommande}</strong>
            </p>

            <p>
              Statut :
              <strong> {commandeCreee.statut}</strong>
            </p>

            <p>
              Total :
              <strong> {formaterPrix(commandeCreee.total)}</strong>
            </p>

            <Link to="/client" className="confirm-order-button">
              Retour au menu
            </Link>
          </section>

        ) : chargement ? (
          <section className="confirmation-card">
            <p>Chargement de votre panier...</p>
          </section>

        ) : (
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
                    Veuillez saisir vos informations de livraison.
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
                  <div className="recap-item" key={item.idArticle}>

                    <div>
                      <span>
                        {item.quantite} × {item.nomPizza}
                      </span>

                      <p>
                        {item.nomTaille} · {item.nomPate}
                      </p>

                      {item.garnitures?.length > 0 && (
                        <p>
                          Garnitures : {item.garnitures.join(', ')}
                        </p>
                      )}
                    </div>

                    <strong>{formaterPrix(item.sousTotal)}</strong>

                  </div>
                ))}

                {panier.length === 0 && (
                  <p>Votre panier est vide.</p>
                )}

              </div>

              <div className="recap-delivery">
                <span>
                  {modeReception === 'livraison'
                    ? 'Frais de livraison'
                    : 'Retrait sur place'}
                </span>

                <strong>
                  {modeReception === 'livraison'
                    ? 'Non définis'
                    : 'Gratuit'}
                </strong>
              </div>

              <div className="recap-total">
                <h3>Total</h3>
                <strong>{formaterPrix(totalCommande)}</strong>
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
                disabled={confirmationEnCours || panier.length === 0}
              >
                {confirmationEnCours
                  ? 'Création en cours...'
                  : 'Confirmer la commande'}
              </button>

              <p className="recap-note">
                Vous pouvez encore modifier votre panier.
              </p>

            </aside>

          </div>
        )}

      </main>

      {/* FOOTER */}
      <Footer />

    </div>
  );
}

export default ConfirmationCommande;
