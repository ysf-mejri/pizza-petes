
import './ConfirmLogout.css';

function ConfirmLogout({ onConfirm, onCancel }) {
  return (
    <div className="logout-overlay">
      <div className="logout-modal">
        <h2>Déconnexion</h2>

        <p>
          Voulez-vous vraiment vous déconnecter ?
        </p>

        <div className="logout-actions">
          <button
            type="button"
            className="logout-confirm-btn"
            onClick={onConfirm}
          >
            Déconnexion
          </button>

          <button
            type="button"
            className="logout-cancel-btn"
            onClick={onCancel}
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmLogout;
