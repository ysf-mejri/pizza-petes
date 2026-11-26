export default function ConfirmModal({ titre, message, onConfirmer, onRetour }) {
  return (
    <div className="modal-overlay">
      <div className="card modal">
        <h3>{titre}</h3>
        <p>{message}</p>
        <div className="form-actions">
          <button className="btn btn-secondary" onClick={onRetour}>Retour</button>
          <button className="btn btn-danger" onClick={onConfirmer}>Confirmer</button>
        </div>
      </div>
    </div>
  );
}5