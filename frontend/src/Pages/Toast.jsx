
import { useEffect, useState } from "react";
import { CheckCircle, X } from "lucide-react";
import "./Toast.css";

function Toast({ message: externalMessage = "", title }) {
  const [message, setMessage] = useState("");
  const [toastTitle, setToastTitle] = useState("Connexion réussie !");

  // Récupérer le message à afficher
  useEffect(() => {
    if (externalMessage) {
      setMessage(externalMessage);
      setToastTitle(title || "Opération réussie !");
      return;
    }

    const welcomeMessage = sessionStorage.getItem("welcomeToast");

    if (welcomeMessage) {
      setMessage(welcomeMessage);
      setToastTitle("Connexion réussie !");
      sessionStorage.removeItem("welcomeToast");
    } else {
      setMessage("");
    }
  }, [externalMessage, title]);

  // Disparition automatique après 4 secondes
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [message]);

  if (!message) return null;

  return (
    <div className="toast-notification" role="status" aria-live="polite">
      <CheckCircle size={24} className="toast-icon" />

      <div className="toast-content">
        <strong>{toastTitle}</strong>
        <p>{message}</p>
      </div>

      <button
        type="button"
        className="toast-close"
        onClick={() => setMessage("")}
        aria-label="Fermer la notification"
      >
        <X size={18} />
      </button>
    </div>
  );
}

export default Toast;
