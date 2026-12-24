
import { ShoppingCart, X } from "lucide-react";
import "./ConfirmationModal.css";

function ConfirmationModal({
  ouvert,
  titre = "Confirmer votre choix",
  message,
  onConfirmer,
  onAnnuler,
  chargement = false,
}) {
  if (!ouvert) return null;

  return (
    <div
      className="confirmation-overlay"
      onClick={onAnnuler}
    >
      <div
        className="confirmation-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="confirmation-close"
          onClick={onAnnuler}
          disabled={chargement}
          aria-label="Fermer"
        >
          <X size={21} />
        </button>

        <div className="confirmation-icon">
          <ShoppingCart size={32} />
        </div>

        <h2>{titre}</h2>

        <p>{message}</p>

        <div className="confirmation-actions">
          <button
            type="button"
            className="confirmation-cancel"
            onClick={onAnnuler}
            disabled={chargement}
          >
            Annuler
          </button>

          <button
            type="button"
            className="confirmation-accept"
            onClick={onConfirmer}
            disabled={chargement}
          >
            {chargement ? "Ajout..." : "Confirmer"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmationModal;
