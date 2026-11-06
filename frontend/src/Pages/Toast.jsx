
import { useEffect, useState } from "react";
import { CheckCircle } from "lucide-react";
import "./Toast.css";

function Toast() {
  const [message, setMessage] = useState("");

  // Récupérer le message après la connexion
  useEffect(() => {
    const welcomeMessage = sessionStorage.getItem("welcomeToast");

    if (welcomeMessage) {
      setMessage(welcomeMessage);
      sessionStorage.removeItem("welcomeToast");
    }
  }, []);

  // Faire disparaître la notification après 4 secondes
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [message]);

  if (!message) return null;

  return (
    <div className="toast-notification">
      <CheckCircle size={24} className="toast-icon" />
      <div className="toast-content">
        <strong>Connexion réussie !</strong>
        <p>{message}</p>
      </div>
    </div>
  );
}

export default Toast;
