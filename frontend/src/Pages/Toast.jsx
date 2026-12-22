
import { useEffect, useState } from "react";
import { CheckCircle, AlertCircle } from "lucide-react";
import "./Toast.css";

function Toast({
  message: externalMessage = "",
  title,
  type = "success"
}) {
  const [message, setMessage] = useState("");
  const [toastTitle, setToastTitle] = useState("Connexion réussie !");
  const [toastType, setToastType] = useState("success");

  // Message reçu depuis une autre page ou message de connexion
  useEffect(() => {
    if (externalMessage) {
      setMessage(externalMessage);
      setToastTitle(title || "Opération réussie !");
      setToastType(type);
      return;
    }

    const welcomeMessage = sessionStorage.getItem("welcomeToast");

    if (welcomeMessage) {
      setMessage(welcomeMessage);
      setToastTitle("Connexion réussie !");
      setToastType("success");
      sessionStorage.removeItem("welcomeToast");
    } else {
      setMessage("");
    }
  }, [externalMessage, title, type]);

  // Disparition après 4 secondes
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [message]);

  if (!message) return null;

  const Icon = toastType === "error" ? AlertCircle : CheckCircle;

  return (
    <div className={`toast-notification toast-${toastType}`}>
      <Icon size={24} className="toast-icon" />

      <div className="toast-content">
        <strong>{toastTitle}</strong>
        <p>{message}</p>
      </div>
    </div>
  );
}

export default Toast;
