
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, ShoppingCart, Package, RefreshCw } from "lucide-react";

import {
  favoriAPI,
  tailleAPI,
  pateAPI,
  garnitureAPI,
  panierAPI,
  pizzaAPI
} from "../services/api";

import ClientPageHeader from "../components/HeadersFooter/ClientPageHeader";
import Footer from "../components/HeadersFooter/Footer";
import Toast from "./Toast";
import ConfirmationModal from "../components/ConfirmationModal";
import "./Favoris.css";

const API_URL = "http://localhost:8080";

// ======================================
// FONCTIONS UTILITAIRES
// ======================================

function obtenirListe(resultat) {
  if (Array.isArray(resultat)) return resultat;
  if (Array.isArray(resultat?.content)) return resultat.content;
  if (Array.isArray(resultat?.data)) return resultat.data;
  if (Array.isArray(resultat?.garnitures)) return resultat.garnitures;
  if (Array.isArray(resultat?.tailles)) return resultat.tailles;
  if (Array.isArray(resultat?.pates)) return resultat.pates;
  if (Array.isArray(resultat?.pizzas)) return resultat.pizzas;
  return [];
}

function obtenirImage(imageUrl) {
  if (!imageUrl) return null;

  if (
    imageUrl.startsWith("http://") ||
    imageUrl.startsWith("https://")
  ) {
    return imageUrl;
  }

  if (imageUrl.startsWith("/")) {
    return `${API_URL}${imageUrl}`;
  }

  return `${API_URL}/uploads/pizzas/${imageUrl}`;
}

function obtenirIdPizza(pizza) {
  return pizza?.idPizza ?? pizza?.id ?? pizza?.id_pizza;
}

function obtenirIdTaille(taille) {
  return taille?.idTaille ?? taille?.id ?? taille?.id_taille;
}

function obtenirIdPate(pate) {
  return pate?.idPate ?? pate?.id ?? pate?.id_pate;
}

function obtenirIdGarniture(garniture) {
  return (
    garniture?.idGarniture ??
    garniture?.id ??
    garniture?.id_garniture ??
    garniture?.idGarniture ??
    null
  );
}

function normaliserNom(nom) {
  return String(nom ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");
}

function obtenirGarnitureIds(pizza) {
  const garnitures =
    pizza?.garnitureIds ??
    pizza?.garnitures ??
    pizza?.garnitureList ??
    [];

  if (!Array.isArray(garnitures)) return [];

  return garnitures
    .map((garniture) =>
      typeof garniture === "object"
        ? obtenirIdGarniture(garniture)
        : garniture
    )
    .filter((id) => id != null && Number(id) > 0)
    .map(Number)
    .sort((a, b) => a - b);
}

function obtenirNomPizza(ligne) {
  if (typeof ligne.pizza === "object" && ligne.pizza !== null) {
    return (
      ligne.pizza.nom ??
      ligne.pizza.nomPizza ??
      ligne.nomPizza ??
      "Pizza"
    );
  }

  return ligne.pizza ?? ligne.nomPizza ?? "Pizza";
}

function obtenirPhotoLigne(ligne, catalogue) {
  const imageDirecte =
    ligne.imageUrl ??
    ligne.image ??
    ligne.photo ??
    (typeof ligne.pizza === "object"
      ? ligne.pizza.imageUrl ??
        ligne.pizza.image ??
        ligne.pizza.photo
      : null);

  if (imageDirecte) return obtenirImage(imageDirecte);

  const nomPizza = normaliserNom(obtenirNomPizza(ligne));

  const pizzaCatalogue = catalogue.find(
    (pizza) => normaliserNom(pizza.nom) === nomPizza
  );

  if (!pizzaCatalogue) return null;

  return obtenirImage(
    pizzaCatalogue.imageUrl ??
    pizzaCatalogue.image ??
    pizzaCatalogue.photo
  );
}

function afficherPrix(prix) {
  return Number(prix ?? 0).toFixed(3);
}

function formatDate(date) {
  if (!date) return "Date non disponible";

  return new Date(date).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

// ======================================
// RECHERCHER LA PIZZA DU CATALOGUE
// ======================================

function trouverPizzaCatalogue(ligne, catalogue) {
  const pizzaLigne =
    typeof ligne.pizza === "object" && ligne.pizza !== null
      ? ligne.pizza
      : null;

  const idPizza =
    ligne.idPizza ??
    ligne.id_pizza ??
    obtenirIdPizza(pizzaLigne);

  if (idPizza != null) {
    const pizzaParId = catalogue.find(
      (pizza) =>
        String(obtenirIdPizza(pizza)) === String(idPizza)
    );

    if (pizzaParId) return pizzaParId;
  }

  const nom = normaliserNom(obtenirNomPizza(ligne));

  return catalogue.find(
    (pizza) => normaliserNom(pizza.nom) === nom
  );
}

// ======================================
// RECHERCHER LA TAILLE ET LA PÂTE
// ======================================

function trouverIdOption(ligne, liste, type) {
  const estTaille = type === "taille";

  const optionLigne = estTaille
    ? ligne.taille
    : ligne.pate;

  const idDirect = estTaille
    ? ligne.idTaille ??
      ligne.id_taille ??
      (typeof optionLigne === "object"
        ? obtenirIdTaille(optionLigne)
        : null)
    : ligne.idPate ??
      ligne.id_pate ??
      (typeof optionLigne === "object"
        ? obtenirIdPate(optionLigne)
        : null);

  if (idDirect != null) return Number(idDirect);

  const nomRecherche = normaliserNom(
    typeof optionLigne === "object"
      ? optionLigne.nom ??
        optionLigne.nomTaille ??
        optionLigne.nomPate ??
        optionLigne.libelle
      : optionLigne
  );

  if (!nomRecherche) return null;

  const option = liste.find((element) => {
    const nomOption = normaliserNom(
      element.nom ??
      element.nomTaille ??
      element.nomPate ??
      element.libelle
    );

    return nomOption === nomRecherche;
  });

  if (!option) return null;

  return Number(
    estTaille
      ? obtenirIdTaille(option)
      : obtenirIdPate(option)
  );
}

// ======================================
// RÉCUPÉRER LES GARNITURES D'UNE LIGNE
// ======================================

function obtenirGarnituresLigne(
  ligne,
  pizzaCatalogue,
  garnituresDisponibles
) {
  // Cas 1 : les identifiants sont directement fournis.
  if (Array.isArray(ligne.garnitureIds)) {
    return ligne.garnitureIds
      .map(Number)
      .filter((id) => Number.isInteger(id) && id > 0);
  }

  // Cas 2 : les garnitures sont fournies sous forme de liste.
  const garnitures = Array.isArray(ligne.garnitures)
    ? ligne.garnitures
    : [];

  if (garnitures.length === 0) return [];

  // Cas 3 : les garnitures sont des objets avec leurs identifiants.
  const idsDirects = garnitures.map((garniture) => {
    if (typeof garniture === "number") return garniture;

    if (typeof garniture === "string") return null;

    return obtenirIdGarniture(garniture);
  });

  if (idsDirects.every((id) => id != null)) {
    return idsDirects
      .map(Number)
      .filter((id) => Number.isInteger(id) && id > 0);
  }

  // Construire une liste de recherche avec toutes les garnitures disponibles.
  const toutesLesGarnitures = [
    ...garnituresDisponibles,
    ...(pizzaCatalogue?.garnitures ?? []),
    ...(pizzaCatalogue?.garnitureList ?? [])
  ];

  // Éviter les doublons dans la liste de recherche.
  const garnituresUniques = Array.from(
    new Map(
      toutesLesGarnitures
        .filter(Boolean)
        .map((garniture) => [
          String(obtenirIdGarniture(garniture) ?? normaliserNom(
            garniture.nom ??
            garniture.nomGarniture ??
            garniture.libelle
          )),
          garniture
        ])
    ).values()
  );

  // Convertir chaque nom en identifiant.
  const ids = garnitures.map((garniture) => {
    const nomRecherche = normaliserNom(
      typeof garniture === "object" && garniture !== null
        ? garniture.nom ??
          garniture.nomGarniture ??
          garniture.libelle
        : garniture
    );

    if (!nomRecherche) return null;

    const correspondance = garnituresUniques.find((element) => {
      const nomDisponible = normaliserNom(
        element.nom ??
        element.nomGarniture ??
        element.libelle
      );

      return nomDisponible === nomRecherche;
    });

    return correspondance
      ? obtenirIdGarniture(correspondance)
      : null;
  });

  if (ids.every((id) => id != null)) {
    return ids
      .map(Number)
      .filter((id) => Number.isInteger(id) && id > 0);
  }

  const garnituresIntrouvables = garnitures.filter(
    (garniture, index) => ids[index] == null
  );

  console.error("Garnitures de la ligne :", garnitures);
  console.error("Garnitures disponibles :", garnituresDisponibles);
  console.error("Pizza du catalogue :", pizzaCatalogue);
  console.error("Garnitures introuvables :", garnituresIntrouvables);

  throw new Error(
    `Identifiants introuvables pour les garnitures de ${obtenirNomPizza(ligne)} : ${
      garnituresIntrouvables
        .map((g) =>
          typeof g === "object"
            ? g.nom ?? g.nomGarniture ?? g.libelle ?? "Inconnue"
            : g
        )
        .join(", ")
    }.`
  );
}

// ======================================
// COMPOSANT FAVORIS
// ======================================

function Favoris() {
  const navigate = useNavigate();

  const [pizzas, setPizzas] = useState([]);
  const [commandes, setCommandes] = useState([]);
  const [catalogue, setCatalogue] = useState([]);

  const [tailles, setTailles] = useState([]);
  const [pates, setPates] = useState([]);
  const [garnituresDisponibles, setGarnituresDisponibles] = useState([]);

  const [chargement, setChargement] = useState(true);
  const [ajoutEnCours, setAjoutEnCours] = useState(null);
  const [suppressionCommande, setSuppressionCommande] = useState(null);
  const [recommandeEnCours, setRecommandeEnCours] = useState(null);

  const [pizzaSelectionnee, setPizzaSelectionnee] = useState(null);
  const [commandeSelectionnee, setCommandeSelectionnee] = useState(null);

  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    chargerFavoris();
  }, []);

  // ======================================
  // RÉCUPÉRER LES DÉTAILS D'UNE COMMANDE
  // ======================================

  async function recupererDetailsCommande(idCommande) {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("jwt") ||
      localStorage.getItem("accessToken") ||
      sessionStorage.getItem("token") ||
      sessionStorage.getItem("jwt") ||
      sessionStorage.getItem("accessToken");

    if (!token) {
      throw new Error("SESSION_EXPIRED");
    }

    const response = await fetch(
      `${API_URL}/api/client/commandes/${idCommande}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (response.status === 401) {
      throw new Error("SESSION_EXPIRED");
    }

    if (!response.ok) {
      throw new Error(
        `Impossible de récupérer la commande #${idCommande}.`
      );
    }

    return response.json();
  }

  // ======================================
  // CHARGER LES FAVORIS
  // ======================================

  async function chargerFavoris() {
    setChargement(true);
    setErreur("");

    try {
      const [
        resultatPizzas,
        resultatCommandes,
        resultatTailles,
        resultatPates,
        resultatCatalogue,
        resultatGarnitures
      ] = await Promise.all([
        favoriAPI.getPizzas(),
        favoriAPI.getCommandes(),
        tailleAPI.getAll(),
        pateAPI.getAll(),
        pizzaAPI.getCatalogueClient(),
        garnitureAPI.getAll()
      ]);

      const listePizzas = obtenirListe(resultatPizzas);
      const listeCommandes = obtenirListe(resultatCommandes);
      const listeCatalogue = obtenirListe(resultatCatalogue);
      const listeTailles = obtenirListe(resultatTailles);
      const listePates = obtenirListe(resultatPates);
      const listeGarnitures = obtenirListe(resultatGarnitures);

      setPizzas(listePizzas);
      setCatalogue(listeCatalogue);
      setTailles(listeTailles);
      setPates(listePates);
      setGarnituresDisponibles(listeGarnitures);

      const commandesAvecDetails = await Promise.all(
        listeCommandes.map(async (commande) => {
          const idCommande =
            commande.idCommande ?? commande.id;

          try {
            const details =
              await recupererDetailsCommande(idCommande);

            console.log(
              `Détails commande #${idCommande} :`,
              details
            );

            return {
              ...commande,
              detailsCommande: details
            };
          } catch (error) {
            console.error(
              `Erreur détails commande #${idCommande} :`,
              error
            );

            return {
              ...commande,
              erreurDetails: error.message
            };
          }
        })
      );

      setCommandes(commandesAvecDetails);
    } catch (error) {
      console.error("Erreur chargement favoris :", error);

      setErreur(
        error.message === "SESSION_EXPIRED"
          ? "Votre session a expiré. Veuillez vous reconnecter."
          : error.message || "Impossible de charger vos favoris."
      );
    } finally {
      setChargement(false);
    }
  }

  // ======================================
  // SUPPRIMER UNE PIZZA FAVORITE
  // ======================================

  async function supprimerFavori(idPizza) {
    setErreur("");
    setMessage("");

    try {
      await favoriAPI.supprimerPizza(idPizza);

      setPizzas((anciennes) =>
        anciennes.filter(
          (pizza) =>
            String(obtenirIdPizza(pizza)) !== String(idPizza)
        )
      );

      setMessage("Pizza retirée des favoris.");
    } catch (error) {
      console.error("Erreur suppression favori :", error);
      setErreur("Impossible de supprimer ce favori.");
    }
  }

  // ======================================
  // SUPPRIMER UNE COMMANDE FAVORITE
  // ======================================

  async function supprimerCommandeFavorite(idCommande) {
    setSuppressionCommande(idCommande);
    setErreur("");
    setMessage("");

    try {
      await favoriAPI.supprimerCommande(idCommande);

      setCommandes((anciennes) =>
        anciennes.filter(
          (commande) =>
            String(commande.idCommande ?? commande.id) !==
            String(idCommande)
        )
      );

      setMessage("Commande retirée des favoris.");
    } catch (error) {
      console.error("Erreur suppression commande favorite :", error);
      setErreur("Impossible de retirer cette commande des favoris.");
    } finally {
      setSuppressionCommande(null);
    }
  }

  // ======================================
  // PERSONNALISER UNE PIZZA
  // ======================================

  function personnaliserPizza(idPizza) {
    navigate("/client/personnaliser", {
      state: { idPizza }
    });
  }

  // ======================================
  // AJOUTER UNE PIZZA FAVORITE AU PANIER
  // ======================================

  function ouvrirConfirmation(pizza) {
    setErreur("");
    setMessage("");
    setPizzaSelectionnee(pizza);
  }

  function fermerConfirmationPizza() {
    if (ajoutEnCours !== null) return;
    setPizzaSelectionnee(null);
  }

  async function confirmerAjoutPanier() {
    if (!pizzaSelectionnee || ajoutEnCours !== null) return;

    const idPizza = obtenirIdPizza(pizzaSelectionnee);

    if (!idPizza) return;

    const premiereTaille = tailles.find(
      (taille) =>
        taille.disponible !== false &&
        obtenirIdTaille(taille) != null
    );

    const premierePate = pates.find(
      (pate) =>
        pate.disponible !== false &&
        obtenirIdPate(pate) != null
    );

    if (!premiereTaille || !premierePate) {
      setPizzaSelectionnee(null);
      setErreur(
        "Impossible d'ajouter cette pizza : aucune taille ou pâte disponible."
      );
      return;
    }

    setAjoutEnCours(idPizza);
    setErreur("");
    setMessage("");

    try {
      const donnees = {
        idPizza: Number(idPizza),
        idTaille: Number(obtenirIdTaille(premiereTaille)),
        idPate: Number(obtenirIdPate(premierePate)),
        garnitureIds: obtenirGarnitureIds(pizzaSelectionnee),
        quantite: 1,
        commentaire: ""
      };

      await panierAPI.ajouter(donnees);

      window.dispatchEvent(new Event("panierUpdated"));

      setPizzaSelectionnee(null);
      setMessage("Votre pizza a été ajoutée au panier avec succès !");
    } catch (error) {
      console.error("Erreur ajout panier :", error);
      setErreur(
        error.message || "Impossible d'ajouter la pizza au panier."
      );
    } finally {
      setAjoutEnCours(null);
    }
  }

  // ======================================
  // RECOMMANDER UNE COMMANDE
  // ======================================

  function ouvrirConfirmationCommande(commande) {
    if (!commande.detailsCommande?.lignes?.length) {
      setErreur(
        "Cette commande ne contient aucun article à recommander."
      );
      return;
    }

    setErreur("");
    setMessage("");
    setCommandeSelectionnee(commande);
  }

  function fermerConfirmationCommande() {
    if (recommandeEnCours !== null) return;
    setCommandeSelectionnee(null);
  }

  async function confirmerRecommande() {
    if (!commandeSelectionnee || recommandeEnCours !== null) return;

    const idCommande =
      commandeSelectionnee.idCommande ??
      commandeSelectionnee.id;

    const lignes =
      commandeSelectionnee.detailsCommande?.lignes ?? [];

    if (lignes.length === 0) {
      setErreur("Aucun article trouvé dans cette commande.");
      return;
    }

    setRecommandeEnCours(idCommande);
    setErreur("");
    setMessage("");

    try {
      console.log("Commande sélectionnée :", commandeSelectionnee);
      console.log("Statut :", commandeSelectionnee.statut);
      console.log(
        "Détails de la commande :",
        commandeSelectionnee.detailsCommande
      );
      console.log("Garnitures disponibles :", garnituresDisponibles);

      // Préparer tous les articles avant de commencer l'ajout.
      const articlesAPreparer = lignes.map((ligne, index) => {
        console.log(`Ligne ${index + 1} :`, ligne);

        const pizzaCatalogue =
          trouverPizzaCatalogue(ligne, catalogue);

        const idPizza =
          ligne.idPizza ??
          ligne.id_pizza ??
          obtenirIdPizza(
            typeof ligne.pizza === "object"
              ? ligne.pizza
              : null
          ) ??
          obtenirIdPizza(pizzaCatalogue);

        const idTaille =
          trouverIdOption(ligne, tailles, "taille");

        const idPate =
          trouverIdOption(ligne, pates, "pate");

        if (!idPizza) {
          throw new Error(
            `Pizza introuvable : ${obtenirNomPizza(ligne)}.`
          );
        }

        if (!idTaille) {
          throw new Error(
            `Taille introuvable pour ${obtenirNomPizza(ligne)}.`
          );
        }

        if (!idPate) {
          throw new Error(
            `Pâte introuvable pour ${obtenirNomPizza(ligne)}.`
          );
        }

        const garnitureIds = obtenirGarnituresLigne(
          ligne,
          pizzaCatalogue,
          garnituresDisponibles
        );

        const article = {
          idPizza: Number(idPizza),
          idTaille: Number(idTaille),
          idPate: Number(idPate),
          garnitureIds,
          quantite: Number(ligne.quantite ?? 1),
          commentaire: ligne.commentaire ?? ""
        };

        console.log(
          `Article ${index + 1} à envoyer :`,
          article
        );

        return article;
      });

      // Envoyer les articles un par un au backend.
      for (const [index, article] of articlesAPreparer.entries()) {
        console.log(
          `Ajout de l'article ${index + 1} au panier :`,
          article
        );

        const resultat = await panierAPI.ajouter(article);

        console.log(
          `Réponse backend article ${index + 1} :`,
          resultat
        );
      }

      // Vérifier que les articles sont bien présents dans le panier.
      const panierActualise = await panierAPI.getAll();

      console.log(
        "Panier après recommandation :",
        panierActualise
      );

      window.dispatchEvent(new Event("panierUpdated"));

      setCommandeSelectionnee(null);
      setMessage(
        `La commande #${idCommande} a été ajoutée au panier !`
      );
    } catch (error) {
      console.error("Erreur recommandation commande :", error);
      console.error(
        "Commande concernée :",
        commandeSelectionnee
      );

      setErreur(
        error.message ||
        "Impossible d'ajouter cette commande au panier."
      );
    } finally {
      setRecommandeEnCours(null);
    }
  }

  // ======================================
  // AFFICHAGE
  // ======================================

  return (
    <>
      <ClientPageHeader />

      <main className="favoris-page">
        <section className="favoris-container">

          <div className="favoris-title">
            <h1>Mes Favoris</h1>
            <p>
              Retrouvez les pizzas et les commandes que vous aimez.
            </p>
          </div>

          {chargement ? (
            <p className="favoris-message">
              Chargement de vos favoris...
            </p>
          ) : erreur && pizzas.length === 0 && commandes.length === 0 ? (
            <p className="favoris-message erreur">{erreur}</p>
          ) : pizzas.length === 0 && commandes.length === 0 ? (
            <div className="favoris-vide">
              <Heart size={45} />
              <h2>Aucun favori pour le moment</h2>
              <p>
                Ajoutez vos pizzas ou commandes préférées.
              </p>

              <button
                type="button"
                onClick={() => navigate("/client/menu")}
              >
                Découvrir le menu
              </button>
            </div>
          ) : (
            <>
              {/* MES PIZZAS FAVORITES */}

              {pizzas.length > 0 && (
                <section className="favoris-section">
                  <h2>Mes pizzas favorites</h2>

                  <div className="favoris-grid">
                    {pizzas.map((pizza) => {
                      const idPizza = obtenirIdPizza(pizza);

                      const image = obtenirImage(
                        pizza.imageUrl ||
                        pizza.image ||
                        pizza.photo
                      );

                      return (
                        <article
                          className="favoris-card"
                          key={idPizza}
                        >
                          <div className="favoris-card-image">
                            {image && (
                              <img
                                src={image}
                                alt={pizza.nom || "Pizza"}
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                }}
                              />
                            )}

                            <button
                              type="button"
                              className="favoris-remove-btn"
                              onClick={() =>
                                supprimerFavori(idPizza)
                              }
                              aria-label="Retirer des favoris"
                            >
                              <Heart
                                size={21}
                                fill="currentColor"
                              />
                            </button>
                          </div>

                          <div className="favoris-card-content">
                            <h3>{pizza.nom}</h3>

                            <p>
                              {pizza.description ||
                                "Une délicieuse pizza."}
                            </p>

                            <div className="favoris-card-bottom">
                              <strong>
                                {afficherPrix(
                                  pizza.prixBase ?? pizza.prix
                                )} DT
                              </strong>

                              <button
                                type="button"
                                onClick={() =>
                                  personnaliserPizza(idPizza)
                                }
                              >
                                Personnaliser
                              </button>
                            </div>

                            <button
                              type="button"
                              className="favoris-add-cart-btn"
                              onClick={() =>
                                ouvrirConfirmation(pizza)
                              }
                              disabled={ajoutEnCours === idPizza}
                            >
                              <ShoppingCart size={18} />

                              {ajoutEnCours === idPizza
                                ? "Ajout..."
                                : "Ajouter au panier"}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* MES COMMANDES FAVORITES */}

              {commandes.length > 0 && (
                <section className="favoris-section">
                  <h2>Mes commandes favorites</h2>

                  <div className="favoris-commandes">
                    {commandes.map((commande, index) => {
                      const details = commande.detailsCommande;
                      const lignes = details?.lignes ?? [];

                      const idCommande =
                        commande.idCommande ?? commande.id;

                      return (
                        <article
                          className="favoris-commande-card"
                          key={idCommande ?? index}
                        >
                          <div className="favoris-commande-header">
                            <div>
                              <h3>Commande #{idCommande}</h3>

                              <p>
                                {formatDate(
                                  commande.dateCommande ??
                                  details?.dateCommande
                                )}
                              </p>

                              <strong>
                                {afficherPrix(
                                  commande.total ?? details?.total
                                )} DT
                              </strong>
                            </div>

                            <button
                              type="button"
                              className="favorite-order-button"
                              onClick={() =>
                                supprimerCommandeFavorite(idCommande)
                              }
                              disabled={
                                suppressionCommande === idCommande
                              }
                              aria-label="Retirer cette commande des favoris"
                              title="Retirer des favoris"
                            >
                              <Heart
                                size={22}
                                fill="currentColor"
                              />
                            </button>
                          </div>

                          {commande.erreurDetails ? (
                            <p className="favoris-message erreur">
                              Impossible de charger les articles de cette commande.
                            </p>
                          ) : (
                            <div className="favoris-commande-lignes">
                              {lignes.length > 0 ? (
                                lignes.map((ligne, ligneIndex) => {
                                  const image = obtenirPhotoLigne(
                                    ligne,
                                    catalogue
                                  );

                                  return (
                                    <div
                                      className="favoris-commande-ligne"
                                      key={ligne.idLigne ?? ligneIndex}
                                    >
                                      <div className="favoris-commande-image">
                                        {image ? (
                                          <img
                                            src={image}
                                            alt={obtenirNomPizza(ligne)}
                                            onError={(event) => {
                                              event.currentTarget.style.display = "none";
                                            }}
                                          />
                                        ) : (
                                          <Package size={30} />
                                        )}
                                      </div>

                                      <div className="favoris-commande-info">
                                        <h4>
                                          {obtenirNomPizza(ligne)}
                                        </h4>

                                        <p>
                                          <strong>Taille :</strong>{" "}
                                          {typeof ligne.taille === "object"
                                            ? ligne.taille.nom ??
                                              ligne.taille.nomTaille
                                            : ligne.taille ?? "Non précisée"}
                                        </p>

                                        <p>
                                          <strong>Pâte :</strong>{" "}
                                          {typeof ligne.pate === "object"
                                            ? ligne.pate.nom ??
                                              ligne.pate.nomPate
                                            : ligne.pate ?? "Non précisée"}
                                        </p>

                                        <p>
                                          <strong>Garnitures :</strong>{" "}
                                          {Array.isArray(ligne.garnitures) &&
                                          ligne.garnitures.length > 0
                                            ? ligne.garnitures
                                                .map((g) =>
                                                  typeof g === "object"
                                                    ? g.nom ?? g.nomGarniture
                                                    : g
                                                )
                                                .join(", ")
                                            : "Aucune"}
                                        </p>

                                        <p>
                                          <strong>Quantité :</strong>{" "}
                                          {ligne.quantite ?? 1}
                                        </p>

                                        {ligne.commentaire?.trim() && (
                                          <p>
                                            <strong>Commentaire :</strong>{" "}
                                            {ligne.commentaire}
                                          </p>
                                        )}

                                        <strong>
                                          {afficherPrix(
                                            ligne.prixUnitaire
                                          )} DT / unité
                                        </strong>
                                      </div>
                                    </div>
                                  );
                                })
                              ) : (
                                <p className="favoris-message">
                                  Aucun article trouvé dans cette commande.
                                </p>
                              )}
                            </div>
                          )}

                          <div className="favoris-commande-total">
                            <span>Total de la commande</span>

                            <strong>
                              {afficherPrix(
                                commande.total ?? details?.total
                              )} DT
                            </strong>
                          </div>

                          <button
                            type="button"
                            className="favoris-recommander-btn"
                            onClick={() =>
                              ouvrirConfirmationCommande(commande)
                            }
                            disabled={
                              !lignes.length ||
                              recommandeEnCours === idCommande
                            }
                          >
                            <RefreshCw size={18} />

                            {recommandeEnCours === idCommande
                              ? "Ajout au panier..."
                              : "Recommander"}
                          </button>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}
            </>
          )}
        </section>
      </main>

      <Footer />

      {/* Confirmation d'ajout d'une pizza favorite */}

      <ConfirmationModal
        ouvert={Boolean(pizzaSelectionnee)}
        titre="Confirmer votre choix"
        message={
          pizzaSelectionnee
            ? `Souhaitez-vous ajouter la pizza ${pizzaSelectionnee.nom} à votre panier ?`
            : ""
        }
        onConfirmer={confirmerAjoutPanier}
        onAnnuler={fermerConfirmationPizza}
        chargement={ajoutEnCours !== null}
      />

      {/* Confirmation de recommandation d'une commande */}

      <ConfirmationModal
        ouvert={Boolean(commandeSelectionnee)}
        titre="Recommander cette commande ?"
        message={
          commandeSelectionnee
            ? `Voulez-vous vraiment ajouter tous les articles de la commande #${commandeSelectionnee.idCommande ?? commandeSelectionnee.id} à votre panier ?`
            : ""
        }
        onConfirmer={confirmerRecommande}
        onAnnuler={fermerConfirmationCommande}
        chargement={recommandeEnCours !== null}
      />

      <Toast
        message={message || erreur}
        type={erreur ? "error" : "success"}
        onClose={() => {
          setMessage("");
          setErreur("");
        }}
      />
    </>
  );
}

export default Favoris;
