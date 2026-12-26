
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { commandeAPI } from "../services/api";
import ClientPageHeader from "../components/HeadersFooter/ClientPageHeader";
import Footer from "../components/HeadersFooter/Footer";
import "./SuiviCommande.css";

const ETAPES = ["Reçue", "En préparation", "En livraison", "Livrée"];

const obtenirEtape = (statut) => {
  switch (statut) {
    case "EN_ATTENTE":
      return 1;
    case "EN_PREPARATION":
      return 2;
    case "PRETE":
      return 3;
    case "LIVREE":
      return 4;
    default:
      return 0;
  }
};

const formaterPrix = (prix) =>
  `${Number(prix || 0).toFixed(2)} DT`;

const formaterDate = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleString("fr-FR");
};

function SuiviCommande() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [commandes, setCommandes] = useState([]);
  const [commande, setCommande] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [chargementDetail, setChargementDetail] = useState(false);
  const [annulationEnCours, setAnnulationEnCours] = useState(false);
  const [confirmationOuverte, setConfirmationOuverte] = useState(false);
  const [erreurAnnulation, setErreurAnnulation] = useState("");
  const [erreur, setErreur] = useState("");

  const chargerDetail = async (idCommande) => {
    setErreur("");
    setChargementDetail(true);

    try {
      const data = await commandeAPI.getDetail(idCommande);
      setCommande(data);
    } catch (error) {
      console.error("Erreur détail commande :", error);
      setErreur(error.message || "Impossible de charger la commande.");
    } finally {
      setChargementDetail(false);
    }
  };

  const chargerCommandes = async (idSelectionne = null) => {
    setChargement(true);
    setErreur("");

    try {
      const data = await commandeAPI.historique();

      const commandesActives = (data || []).filter(
        (c) => c.statut !== "ANNULEE"
      );

      setCommandes(commandesActives);

      if (commandesActives.length === 0) {
        setCommande(null);
        return;
      }

      const selection =
        commandesActives.find(
          (c) => String(c.idCommande) === String(idSelectionne)
        ) || commandesActives[0];

      await chargerDetail(selection.idCommande);
    } catch (error) {
      console.error("Erreur historique :", error);

      if (
        error.message?.includes("401") ||
        error.message?.includes("403")
      ) {
        navigate("/login");
      } else {
        setErreur("Impossible de charger votre historique.");
      }
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    chargerCommandes(id);
  }, [id]);

  const selectionnerCommande = (idCommande) => {
    chargerDetail(idCommande);
  };

  // Ouvrir la fenêtre de confirmation
  const ouvrirConfirmation = () => {
    if (!commande || commande.statut !== "EN_ATTENTE") return;

    setErreurAnnulation("");
    setConfirmationOuverte(true);
  };

  // Fermer la fenêtre sans annuler la commande
  const fermerConfirmation = () => {
    if (annulationEnCours) return;

    setConfirmationOuverte(false);
    setErreurAnnulation("");
  };

  // Confirmer et effectuer réellement l'annulation
  const confirmerAnnulation = async () => {
    if (!commande || commande.statut !== "EN_ATTENTE") return;

    setAnnulationEnCours(true);
    setErreurAnnulation("");

    try {
      await commandeAPI.annuler(commande.idCommande);

      const restantes = commandes.filter(
        (c) => c.idCommande !== commande.idCommande
      );

      setCommandes(restantes);
      setCommande(null);
      setConfirmationOuverte(false);

      if (restantes.length > 0) {
        await chargerDetail(restantes[0].idCommande);
      }
    } catch (error) {
      console.error("Erreur annulation :", error);

      setErreurAnnulation(
        error.message || "Impossible d'annuler cette commande. Veuillez réessayer."
      );
    } finally {
      setAnnulationEnCours(false);
    }
  };

  const etapeActuelle = obtenirEtape(commande?.statut);

  return (
    <div className="suivi-page">
      <ClientPageHeader />

      <main className="suivi-contenu">
        <h1>Suivi de mes commandes</h1>

        {erreur && <p className="suivi-erreur">{erreur}</p>}

        {chargement ? (
          <p className="suivi-info">Chargement de vos commandes...</p>
        ) : commandes.length === 0 ? (
          <div className="suivi-vide">
            <h2>Aucune commande disponible</h2>
            <p>Vos commandes apparaîtront ici après votre achat.</p>
          </div>
        ) : (
          <div className="suivi-layout">
            {/* LISTE DES COMMANDES */}
            <aside className="suivi-liste">
              <h2>Mes commandes</h2>

              {commandes.map((c) => (
                <button
                  key={c.idCommande}
                  type="button"
                  className={`suivi-commande-item ${
                    commande?.idCommande === c.idCommande
                      ? "selectionnee"
                      : ""
                  }`}
                  onClick={() => selectionnerCommande(c.idCommande)}
                >
                  <div className="suivi-item-haut">
                    <strong>Commande #{c.idCommande}</strong>
                    <span>{formaterPrix(c.total)}</span>
                  </div>

                  <span className="suivi-item-date">
                    {formaterDate(c.dateCommande)}
                  </span>

                  <span className="suivi-item-statut">
                    {c.statut?.replaceAll("_", " ")}
                  </span>
                </button>
              ))}
            </aside>

            {/* DÉTAILS ET SUIVI */}
            <section className="suivi-details">
              {chargementDetail ? (
                <p className="suivi-info">Chargement des détails...</p>
              ) : commande ? (
                <>
                  <div className="suivi-details-header">
                    <div>
                      <h2>Commande #{commande.idCommande}</h2>
                      <p>{formaterDate(commande.dateCommande)}</p>
                    </div>

                    <span className="suivi-statut">
                      {commande.statut?.replaceAll("_", " ")}
                    </span>
                  </div>

                  {etapeActuelle > 0 && (
                    <div className="suivi-progression">
                      <h3>État de votre commande</h3>

                      <ol className="suivi-etapes">
                        {ETAPES.map((nom, index) => {
                          const numeroEtape = index + 1;
                          const classe =
                            numeroEtape < etapeActuelle
                              ? "fait"
                              : numeroEtape === etapeActuelle
                                ? "actuel"
                                : "";

                          return (
                            <li key={nom} className={classe}>
                              <span className="suivi-rond">
                                {numeroEtape}
                              </span>
                              <span className="suivi-nom">{nom}</span>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  )}

                  <div className="suivi-articles">
                    <h3>Contenu de la commande</h3>

                    {commande.lignes?.map((ligne, index) => (
                      <article
                        className="suivi-article"
                        key={index}
                      >
                        <div className="suivi-article-header">
                          <strong>{ligne.pizza}</strong>
                          <strong>
                            {formaterPrix(
                              ligne.prixUnitaire * ligne.quantite
                            )}
                          </strong>
                        </div>

                        <p>
                          Taille : {ligne.taille || "Non précisée"}
                        </p>
                        <p>
                          Pâte : {ligne.pate || "Non précisée"}
                        </p>
                        <p>
                          Garnitures :{" "}
                          {ligne.garnitures?.length
                            ? ligne.garnitures.join(", ")
                            : "Aucune"}
                        </p>
                        <p>Quantité : {ligne.quantite}</p>
                        <p>
                          Prix unitaire :{" "}
                          {formaterPrix(ligne.prixUnitaire)}
                        </p>

                        {ligne.commentaire && (
                          <p>
                            Commentaire : {ligne.commentaire}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>

                  <div className="suivi-resume">
                    <p>
                      Mode de réception :{" "}
                      <strong>{commande.methode}</strong>
                    </p>

                    <div className="suivi-total">
                      <span>Total</span>
                      <strong>{formaterPrix(commande.total)}</strong>
                    </div>
                  </div>

                  {commande.statut === "EN_ATTENTE" && (
                    <button
                      type="button"
                      className="suivi-annuler-btn"
                      onClick={ouvrirConfirmation}
                      disabled={annulationEnCours}
                    >
                      Annuler ma commande
                    </button>
                  )}
                </>
              ) : (
                <p className="suivi-info">
                  Sélectionnez une commande pour voir ses détails.
                </p>
              )}
            </section>
          </div>
        )}
      </main>

      {/* FENÊTRE PERSONNALISÉE DE CONFIRMATION */}
      {confirmationOuverte && (
        <div
          className="suivi-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              fermerConfirmation();
            }
          }}
        >
          <div
            className="suivi-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="suivi-modal-titre"
            aria-describedby="suivi-modal-description"
          >
            <div className="suivi-modal-icon">
              !
            </div>

            <h2 id="suivi-modal-titre">
              Annuler votre commande ?
            </h2>

            <p id="suivi-modal-description">
              Êtes-vous sûr de vouloir annuler la commande{" "}
              <strong>#{commande?.idCommande}</strong> ?
              Cette action ne pourra pas être annulée.
            </p>

            {erreurAnnulation && (
              <p className="suivi-modal-erreur" role="alert">
                {erreurAnnulation}
              </p>
            )}

            <div className="suivi-modal-actions">
              <button
                type="button"
                className="suivi-modal-garder"
                onClick={fermerConfirmation}
                disabled={annulationEnCours}
              >
                Garder ma commande
              </button>

              <button
                type="button"
                className="suivi-modal-confirmer"
                onClick={confirmerAnnulation}
                disabled={annulationEnCours}
              >
                {annulationEnCours
                  ? "Annulation..."
                  : "Oui, annuler"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default SuiviCommande;
