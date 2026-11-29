import { useEffect, useState } from "react";
import ConfirmModal from "../../components/ConfirmModal";
import { apiFetch } from "../../utils/api";
import { peutEtreAnnulee, LIBELLES_STATUT } from "../../utils/commandeRules";

export default function AnnulerCommande() {
  const [commandes, setCommandes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [aAnnuler, setAAnnuler] = useState(null);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");

  // Charge la liste depuis le backend
  useEffect(() => {
    apiFetch("/api/admin/commandes")
      .then(({ ok, status, data }) => {
        if (status === 401 || status === 403) {
          throw new Error("Connectez-vous avec un compte administrateur.");
        }
        if (!ok) throw new Error(data.message || "Impossible de charger les commandes.");
        setCommandes(data);
      })
      .catch((e) => setErreur(e.message))
      .finally(() => setChargement(false));
  }, []);

  // Appelé quand l'admin clique sur "Confirmer"
  const confirmerAnnulation = async () => {
    setMessage("");
    setErreur("");
    try {
      const { ok, data } = await apiFetch(
        `/api/admin/commandes/${aAnnuler.idCommande}/annuler`,
        { method: "PATCH" }
      );
      if (!ok) throw new Error(data.message || "Annulation impossible.");

      // Remplace la ligne par la réponse du serveur
      setCommandes(commandes.map((c) => (c.idCommande === data.idCommande ? data : c)));
      setMessage(`Commande n° ${data.idCommande} annulée avec succès.`);
    } catch (e) {
      setErreur(e.message);
    }
    setAAnnuler(null);
  };

  if (chargement) return <div className="container"><p>Chargement...</p></div>;

  return (
    <div className="container">
      <h2>Annuler une commande</h2>
      {message && <p className="success-text">✅ {message}</p>}
      {erreur && <p className="error-text">{erreur}</p>}

      <table className="table">
        <thead>
          <tr>
            <th>N°</th><th>Client</th><th>Date</th><th>Méthode</th>
            <th>Total (TND)</th><th>État</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {commandes.map((c) => (
            <tr key={c.idCommande}>
              <td>{c.idCommande}</td>
              <td>{c.client}</td>
              <td>{new Date(c.dateCommande).toLocaleString("fr-FR")}</td>
              <td>{c.methode}</td>
              <td>{Number(c.total).toFixed(2)}</td>
              <td>{LIBELLES_STATUT[c.statut] || c.statut}</td>
              <td>
                <button
                  className="btn btn-danger"
                  disabled={!peutEtreAnnulee(c.statut)}
                  onClick={() => { setMessage(""); setErreur(""); setAAnnuler(c); }}
                >
                  Annuler
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {commandes.length === 0 && <p>Aucune commande.</p>}

      {aAnnuler && (
        <ConfirmModal
          titre="Annuler la commande"
          message={`Voulez-vous vraiment annuler la commande n° ${aAnnuler.idCommande} de ${aAnnuler.client} (${Number(aAnnuler.total).toFixed(2)} TND) ?`}
          onConfirmer={confirmerAnnulation}
          onRetour={() => setAAnnuler(null)}
        />
      )}
    </div>
  );
}