import { useState } from "react";
import ConfirmModal from "../../components/ConfirmModal";
import { peutEtreAnnulee } from "../../utils/commandeRules";

// Données fictives : à remplacer par l'API (liste de Nasralah)
const COMMANDES_MOCK = [
  { id: 101, client: "Sami Ben Ali", total: 25.5, statut: "en attente" },
  { id: 102, client: "Leila Trabelsi", total: 38.0, statut: "en préparation" },
  { id: 103, client: "Omar Jlassi", total: 14.0, statut: "prête" },
  { id: 104, client: "Nour Gharbi", total: 52.75, statut: "livrée" },
  { id: 105, client: "Rim Haddad", total: 19.0, statut: "annulée" },
];

export default function AnnulerCommande() {
    // La liste des commandes. Au départ : les données fictives.
  // setCommandes sert à la modifier (React réaffiche alors la page).
  const [commandes, setCommandes] = useState(COMMANDES_MOCK);
  const [aAnnuler, setAAnnuler] = useState(null); // commande en attente de confirmation
  const [message, setMessage] = useState("");
// --- Fonction appelée quand l'admin clique sur "Confirmer" ---
  const confirmerAnnulation = () => {
    // Plus tard : appel API (voir ST-21.2)
    setCommandes(commandes.map((c) =>
      c.id === aAnnuler.id ? { ...c, statut: "annulée" } : c
    ));
    setMessage(`Commande n° ${aAnnuler.id} annulée avec succès.`);
    setAAnnuler(null);
  };

  return (
    <div className="container">
      <h2>Annuler une commande</h2>
      {message && <p className="success-text">✅ {message}</p>}

      <table className="table">
        <thead>
          <tr>
            <th>N°</th><th>Client</th><th>Total (TND)</th><th>État</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {commandes.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.client}</td>
              <td>{c.total.toFixed(2)}</td>
              <td>{c.statut}</td>
              <td>
                <button
                  className="btn btn-danger"
                  disabled={!peutEtreAnnulee(c.statut)}
                  onClick={() => { setMessage(""); setAAnnuler(c); }}
                >
                  Annuler
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {aAnnuler && (
        <ConfirmModal
          titre="Annuler la commande"
          message={`Voulez-vous vraiment annuler la commande n° ${aAnnuler.id} de ${aAnnuler.client} (${aAnnuler.total.toFixed(2)} TND) ?`}
          onConfirmer={confirmerAnnulation}
          onRetour={() => setAAnnuler(null)}
        />
      )}
    </div>
  );
}