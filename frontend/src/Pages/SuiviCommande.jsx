import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ClientPageHeader from "../components/HeadersFooter/ClientPageHeader";
import Footer from "../components/HeadersFooter/Footer";
import "./SuiviCommande.css";

const ETAPES = ["Reçue", "En préparation", "En livraison", "Livrée"];

function SuiviCommande() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [numero, setNumero] = useState(id || "");
  const [suivi, setSuivi] = useState(null);
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  const chargerStatut = async (idCommande) => {
    setErreur("");
    setSuivi(null);

    if (!idCommande) return;

    setChargement(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:8080/api/commandes/${idCommande}/statut`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.status === 404) {
        setErreur("Commande introuvable.");
      } else if (response.status === 401 || response.status === 403) {
        navigate("/login");
      } else if (!response.ok) {
        setErreur("Impossible de charger le statut de la commande.");
      } else {
        setSuivi(await response.json());
      }
    } catch {
      setErreur("Impossible de contacter le serveur.");
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    if (id) chargerStatut(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const rechercher = (e) => {
    e.preventDefault();
    if (numero) navigate(`/client/suivi/${numero}`);
  };

  return (
    <div className="suivi-page">
      <ClientPageHeader />

      <main className="suivi-contenu">
        <h1>Suivi de commande</h1>

        <form className="suivi-form" onSubmit={rechercher}>
          <input
            type="number"
            min="1"
            placeholder="Numéro de commande"
            value={numero}
            onChange={(e) => setNumero(e.target.value)}
          />
          <button type="submit">Suivre</button>
        </form>

        {chargement && <p className="suivi-info">Chargement...</p>}
        {erreur && <p className="suivi-erreur">{erreur}</p>}

        {suivi && suivi.etape === 0 && (
          <p className="suivi-annulee">
            Commande #{suivi.idCommande} : annulée
          </p>
        )}

        {suivi && suivi.etape > 0 && (
          <section className="suivi-card">
            <h2>Commande #{suivi.idCommande}</h2>
            <p className="suivi-statut">{suivi.libelle}</p>

            <ol className="suivi-etapes">
              {ETAPES.map((nom, index) => {
                const numeroEtape = index + 1;
                const classe =
                  numeroEtape < suivi.etape
                    ? "fait"
                    : numeroEtape === suivi.etape
                      ? "actuel"
                      : "";
                return (
                  <li key={nom} className={classe}>
                    <span className="suivi-rond">{numeroEtape}</span>
                    <span className="suivi-nom">{nom}</span>
                  </li>
                );
              })}
            </ol>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default SuiviCommande;
