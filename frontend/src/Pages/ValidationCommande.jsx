
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ShoppingCart,
  CheckCircle,
  X
} from "lucide-react";

import { panierAPI, commandeAPI } from "../services/api";
import Footer from "../components/HeadersFooter/Footer";

import "./ValidationCommande.css";

function ValidationCommande() {
  const navigate = useNavigate();

  const [articles, setArticles] = useState([]);
  const [methode, setMethode] = useState("LIVRAISON");

  const [adresseLivraison, setAdresseLivraison] = useState("");
  const [villeLivraison, setVilleLivraison] = useState("");
  const [telephoneLivraison, setTelephoneLivraison] = useState("");

  const [chargement, setChargement] = useState(true);
  const [confirmation, setConfirmation] = useState(false);

  const [idCommande, setIdCommande] = useState(null);
  const [statutCommande, setStatutCommande] = useState("");
  const [totalCommande, setTotalCommande] = useState(null);

  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const [afficherConfirmationRetour, setAfficherConfirmationRetour] =
    useState(false);

  useEffect(() => {
    chargerPanier();
  }, []);

  const chargerPanier = async () => {
    try {
      setChargement(true);
      setErreur("");

      const resultat = await panierAPI.getAll();

      setArticles(Array.isArray(resultat) ? resultat : []);
    } catch (error) {
      console.error("Erreur chargement panier :", error);
      setErreur("Impossible de charger votre panier.");
    } finally {
      setChargement(false);
    }
  };

  // Calcul basé sur le prix unitaire sauvegardé dans le panier
  const total = articles.reduce(
    (somme, article) =>
      somme +
      Number(article.prixUnitaire || 0) *
      Number(article.quantite || 0),
    0
  );

  const nombreArticles = articles.reduce(
    (somme, article) =>
      somme + (Number(article.quantite) || 0),
    0
  );

  const retournerAuPanier = () => {
    navigate("/client/panier");
  };

  const confirmerCommande = async (e) => {
    e.preventDefault();
    setErreur("");

    if (chargement) {
      setErreur("Veuillez patienter pendant le chargement du panier.");
      return;
    }

    if (articles.length === 0) {
      setErreur("Votre panier est vide.");
      return;
    }

    const panierInvalide = articles.some(
      (article) =>
        !article.quantite ||
        Number(article.quantite) <= 0
    );

    if (panierInvalide) {
      setErreur("Veuillez vérifier les quantités de vos pizzas.");
      return;
    }

    if (
      methode === "LIVRAISON" &&
      (!adresseLivraison.trim() ||
        !villeLivraison.trim() ||
        !telephoneLivraison.trim())
    ) {
      setErreur("Veuillez remplir toutes les informations de livraison.");
      return;
    }

    if (
      methode === "LIVRAISON" &&
      !/^[0-9]{8}$/.test(telephoneLivraison.trim())
    ) {
      setErreur("Le numéro de téléphone doit contenir 8 chiffres.");
      return;
    }

    const donnees = {
      methode,
      adresseLivraison:
        methode === "LIVRAISON"
          ? adresseLivraison.trim()
          : null,
      villeLivraison:
        methode === "LIVRAISON"
          ? villeLivraison.trim()
          : null,
      telephoneLivraison:
        methode === "LIVRAISON"
          ? telephoneLivraison.trim()
          : null
    };

    try {
      setEnvoi(true);

      const resultat = await commandeAPI.creer(donnees);

      setIdCommande(resultat.idCommande);
      setStatutCommande(resultat.statut || "EN_ATTENTE");
      setTotalCommande(resultat.total ?? total);

      setConfirmation(true);

      // Le backend vide automatiquement le panier.
      setArticles([]);

    } catch (error) {
      console.error("Erreur création commande :", error);

      setErreur(
        error.message ||
          "Une erreur est survenue lors de la création de la commande."
      );
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <div className="validation-page">

      <header className="client-header">
        <div className="client-header-brand">
          <img src="/Logo.jpg" alt="Logo Pizza Pete's" />
          <h2>Espace client</h2>
        </div>
      </header>

      <main className="validation-container">

        {chargement ? (
          <div className="validation-chargement">
            Chargement de votre commande...
          </div>
        ) : confirmation ? (

          <div className="validation-succes">
            <CheckCircle size={65} />

            <h1>Commande confirmée !</h1>

            <p>Votre commande a été enregistrée avec succès.</p>

            <h2>Numéro de commande : #{idCommande}</h2>

            {statutCommande && (
              <p>
                Statut : <strong>{statutCommande}</strong>
              </p>
            )}

            {totalCommande !== null && (
              <p>
                Total :{" "}
                <strong>
                  {Number(totalCommande).toFixed(2)} TND
                </strong>
              </p>
            )}

            <p>Merci d'avoir choisi Pizza Pete's !</p>

            <button onClick={() => navigate("/client")}>
              Retour à l'accueil
            </button>
          </div>

        ) : (
          <>
            <button
              className="validation-retour"
              onClick={() => setAfficherConfirmationRetour(true)}
            >
              <ArrowLeft size={18} />
              Retour au panier
            </button>

            <h1>
              <ShoppingCart />
              Validation de commande
            </h1>

            {erreur && (
              <p className="validation-erreur">{erreur}</p>
            )}

            {articles.length === 0 ? (
              <div className="validation-vide">
                <h2>Votre panier est vide</h2>

                <button onClick={() => navigate("/client/menu")}>
                  Découvrir nos pizzas
                </button>
              </div>
            ) : (
              <form onSubmit={confirmerCommande}>

                <section className="validation-section">
                  <h2>1. Mode de réception</h2>

                  <div className="validation-methodes">
                    <label className={methode === "LIVRAISON" ? "active" : ""}>
                      <input
                        type="radio"
                        name="methode"
                        value="LIVRAISON"
                        checked={methode === "LIVRAISON"}
                        onChange={(e) => setMethode(e.target.value)}
                      />
                      Livraison à domicile
                    </label>

                    <label className={methode === "EMPORTER" ? "active" : ""}>
                      <input
                        type="radio"
                        name="methode"
                        value="EMPORTER"
                        checked={methode === "EMPORTER"}
                        onChange={(e) => setMethode(e.target.value)}
                      />
                      À emporter
                    </label>
                  </div>
                </section>

                {methode === "LIVRAISON" && (
                  <section className="validation-section">
                    <h2>2. Informations de livraison</h2>

                    <label>Adresse de livraison</label>

                    <input
                      type="text"
                      value={adresseLivraison}
                      onChange={(e) =>
                        setAdresseLivraison(e.target.value)
                      }
                      placeholder="Exemple : 12 rue de la Liberté"
                      required
                    />

                    <label>Ville</label>

                    <input
                      type="text"
                      value={villeLivraison}
                      onChange={(e) =>
                        setVilleLivraison(e.target.value)
                      }
                      placeholder="Votre ville"
                      required
                    />

                    <label>Numéro de téléphone</label>

                    <input
                      type="tel"
                      value={telephoneLivraison}
                      onChange={(e) =>
                        setTelephoneLivraison(e.target.value)
                      }
                      placeholder="8 chiffres"
                      maxLength={8}
                      required
                    />
                  </section>
                )}

                <section className="validation-section">
                  <h2>
                    {methode === "LIVRAISON" ? "3." : "2."} Récapitulatif
                  </h2>

                  {articles.map((article) => (
                    <div
                      className="validation-article"
                      key={article.idArticle}
                    >
                      <div>
                        <h3>{article.nomPizza}</h3>

                        <p>Taille : {article.nomTaille}</p>
                        <p>Pâte : {article.nomPate}</p>

                        <p>
                          Garnitures :{" "}
                          {article.garnitures?.length
                            ? article.garnitures.join(", ")
                            : "Aucune"}
                        </p>

                        <p>Quantité : {article.quantite}</p>
                      </div>

                      <strong>
                        {(
                          Number(article.prixUnitaire || 0) *
                          Number(article.quantite || 0)
                        ).toFixed(2)} TND
                      </strong>
                    </div>
                  ))}

                  <div className="validation-total">
                    Total : {total.toFixed(2)} TND
                  </div>
                </section>

                <button
                  className="validation-confirmer"
                  type="submit"
                  disabled={envoi || articles.length === 0}
                >
                  {envoi
                    ? "Confirmation en cours..."
                    : "Confirmer ma commande"}
                </button>

              </form>
            )}
          </>
        )}

      </main>

      <Footer />

      {afficherConfirmationRetour && (
        <div className="validation-modal-overlay">
          <div
            className="validation-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="validation-modal-titre"
          >
            <button
              type="button"
              className="validation-modal-fermer"
              onClick={() => setAfficherConfirmationRetour(false)}
              aria-label="Fermer"
            >
              <X size={20} />
            </button>

            <h2 id="validation-modal-titre">
              Retourner au panier ?
            </h2>

            <p>
              Vous êtes sur le point de revenir à votre panier.
              Les informations saisies pour cette commande ne seront
              pas conservées.
            </p>

            <div className="validation-modal-actions">
              <button
                type="button"
                className="validation-modal-confirmer"
                onClick={retournerAuPanier}
              >
                Oui, retourner au panier
              </button>

              <button
                type="button"
                className="validation-modal-annuler"
                onClick={() => setAfficherConfirmationRetour(false)}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default ValidationCommande;
