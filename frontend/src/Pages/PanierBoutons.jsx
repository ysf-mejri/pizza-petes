
import { useState } from "react";
import { Minus, Plus, Trash2, X, AlertTriangle } from "lucide-react";
import { panierAPI } from "../services/api";
import "./PanierBoutons.css";

function PanierBoutons({ article, onChange }) {
  const [confirmationOuverte, setConfirmationOuverte] = useState(false);
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);

  const changerQuantite = async (nouvelleQuantite) => {
    if (nouvelleQuantite < 1) return;

    try {
      await panierAPI.modifierQuantite(
        article.idArticle,
        nouvelleQuantite
      );
      onChange();
    } catch (error) {
      console.error(error);
      alert("Impossible de modifier la quantité.");
    }
  };

  const supprimer = async () => {
    try {
      setSuppressionEnCours(true);

      await panierAPI.supprimerArticle(article.idArticle);

      setConfirmationOuverte(false);
      onChange();
    } catch (error) {
      console.error(error);
      alert("Impossible de supprimer l'article.");
    } finally {
      setSuppressionEnCours(false);
    }
  };

  return (
    <>
      <div className="panier-boutons">
        <button
          type="button"
          onClick={() => changerQuantite(Number(article.quantite) - 1)}
          disabled={Number(article.quantite) <= 1}
          aria-label="Diminuer la quantité"
        >
          <Minus size={16} />
        </button>

        <span>{article.quantite}</span>

        <button
          type="button"
          onClick={() => changerQuantite(Number(article.quantite) + 1)}
          aria-label="Augmenter la quantité"
        >
          <Plus size={16} />
        </button>

        <button
          type="button"
          className="panier-supprimer"
          onClick={() => setConfirmationOuverte(true)}
          aria-label="Supprimer l'article"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {confirmationOuverte && (
        <div
          className="confirmation-panier-overlay"
          onClick={() => {
            if (!suppressionEnCours) {
              setConfirmationOuverte(false);
            }
          }}
        >
          <div
            className="confirmation-panier-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmation-panier-titre"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="confirmation-panier-close"
              onClick={() => setConfirmationOuverte(false)}
              disabled={suppressionEnCours}
              aria-label="Fermer"
            >
              <X size={20} />
            </button>

            <div className="confirmation-panier-icon">
              <AlertTriangle size={30} />
            </div>

            <h2 id="confirmation-panier-titre">
              Supprimer cet article ?
            </h2>

            <p>
              Voulez-vous vraiment retirer{" "}
              <strong>{article.nomPizza}</strong> de votre panier ?
            </p>

            <div className="confirmation-panier-actions">
              <button
                type="button"
                className="confirmation-panier-annuler"
                onClick={() => setConfirmationOuverte(false)}
                disabled={suppressionEnCours}
              >
                Annuler
              </button>

              <button
                type="button"
                className="confirmation-panier-supprimer"
                onClick={supprimer}
                disabled={suppressionEnCours}
              >
                <Trash2 size={17} />
                {suppressionEnCours ? "Suppression..." : "Supprimer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default PanierBoutons;
