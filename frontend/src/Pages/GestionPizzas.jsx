
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { deconnecter } from "../utils/deconnexion";
import ConfirmLogout from "./ConfirmLogout";
import "./GestionPizzas.css";

function GestionPizzas() {
  const navigate = useNavigate();

  const [pizzas, setPizzas] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  const [garnitures, setGarnitures] = useState([]);
  const [chargementGarnitures, setChargementGarnitures] = useState(false);
  const [erreurGarnitures, setErreurGarnitures] = useState("");

  const [modalOuvert, setModalOuvert] = useState(false);
  const [enregistrement, setEnregistrement] = useState(false);
  const [pizzaEnModification, setPizzaEnModification] = useState(null);

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const [pizzaASupprimer, setPizzaASupprimer] = useState(null);
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);

  const [toast, setToast] = useState(null);

  // Gestion de l'image de la pizza
  const [imageSelectionnee, setImageSelectionnee] = useState(null);
  const [apercuImage, setApercuImage] = useState("");
  const [imageASupprimer, setImageASupprimer] = useState(false);
  const [gestionImageEnCours, setGestionImageEnCours] = useState(false);

  const [nouvellePizza, setNouvellePizza] = useState({
    nom: "",
    description: "",
    prixBase: "",
    disponible: true,
    garnitureIds: [],
  });

  // Affichage des notifications
  const afficherToast = (message, type = "success") => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const formatPrix = (prix) =>
    `${Number(prix || 0).toFixed(2)} DT`;

  const getToken = () =>
    localStorage.getItem("token") ||
    localStorage.getItem("jwt") ||
    localStorage.getItem("accessToken") ||
    sessionStorage.getItem("token") ||
    sessionStorage.getItem("jwt") ||
    sessionStorage.getItem("accessToken");

  const getAuthHeaders = (json = true) => {
    const token = getToken();

    if (!token) {
      throw new Error("Token introuvable. Veuillez vous reconnecter.");
    }

    return {
      ...(json ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
    };
  };

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return "";
    return imageUrl.startsWith("http")
      ? imageUrl
      : `http://localhost:8081${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
  };

  // Déconnexion
  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    deconnecter();
    navigate("/login");
  };

  // Charger le catalogue
  const chargerPizzas = async () => {
    setChargement(true);
    setErreur("");

    try {
      const response = await fetch(
        "http://localhost:8081/api/admin/pizzas",
        { headers: getAuthHeaders() }
      );

      if (!response.ok) {
        throw new Error("Impossible de récupérer le catalogue.");
      }

      const data = await response.json();
      setPizzas(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      setErreur(error.message);
    } finally {
      setChargement(false);
    }
  };

  // Charger les garnitures
  const chargerGarnitures = async () => {
    setChargementGarnitures(true);
    setErreurGarnitures("");

    try {
      const response = await fetch(
        "http://localhost:8081/api/garnitures",
        {
          method: "GET",
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Impossible de récupérer les garnitures. Erreur HTTP : ${response.status}`
        );
      }

      const data = await response.json();

      setGarnitures(
        Array.isArray(data)
          ? data.filter((g) => g.disponible === true)
          : []
      );
    } catch (error) {
      console.error(error);
      setErreurGarnitures(error.message);
    } finally {
      setChargementGarnitures(false);
    }
  };

  useEffect(() => {
    chargerPizzas();
    chargerGarnitures();
  }, []);

  // Calcul du prix total du formulaire
  const prixTotalFormulaire = useMemo(() => {
    const prixBase = Number(nouvellePizza.prixBase) || 0;

    const prixGarnitures = garnitures
      .filter((g) =>
        nouvellePizza.garnitureIds.includes(Number(g.idGarniture))
      )
      .reduce((total, g) => total + Number(g.prix || 0), 0);

    return prixBase + prixGarnitures;
  }, [nouvellePizza.prixBase, nouvellePizza.garnitureIds, garnitures]);

  // Calcul du prix total d'une pizza dans le catalogue
  const calculerPrixTotal = (pizza) => {
    const prixGarnitures = garnitures
      .filter((g) =>
        (pizza.garnitureIds || []).some(
          (id) => Number(id) === Number(g.idGarniture)
        )
      )
      .reduce((total, g) => total + Number(g.prix || 0), 0);

    return Number(pizza.prixBase || 0) + prixGarnitures;
  };

  // Ouvrir le formulaire d'ajout
  const ajouterPizza = () => {
    setPizzaEnModification(null);

    setNouvellePizza({
      nom: "",
      description: "",
      prixBase: "",
      disponible: true,
      garnitureIds: [],
    });

    setImageSelectionnee(null);
    setApercuImage("");
    setImageASupprimer(false);
    setErreur("");
    setModalOuvert(true);
  };

  // Ouvrir le formulaire de modification
  const modifierPizza = (pizza) => {
    setPizzaEnModification(pizza);

    setNouvellePizza({
      nom: pizza.nom || "",
      description: pizza.description || "",
      prixBase: pizza.prixBase ?? "",
      disponible: pizza.disponible,
      garnitureIds: Array.isArray(pizza.garnitureIds)
        ? pizza.garnitureIds.map(Number)
        : [],
    });

    setImageSelectionnee(null);
    setApercuImage("");
    setImageASupprimer(false);
    setErreur("");
    setModalOuvert(true);
  };

  // Modifier les champs
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setNouvellePizza((ancienne) => ({
      ...ancienne,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Sélectionner une image pour la pizza
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formatsAutorises = ["image/jpeg", "image/png", "image/webp"];
    if (!formatsAutorises.includes(file.type)) {
      afficherToast("Formats autorisés : JPG, PNG et WEBP.", "error");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      afficherToast("L'image ne doit pas dépasser 5 Mo.", "error");
      e.target.value = "";
      return;
    }

    setImageSelectionnee(file);
    setApercuImage(URL.createObjectURL(file));
    setImageASupprimer(false);
  };

  // Envoyer l'image après l'enregistrement de la pizza
  const envoyerImage = async (pizzaId, file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(
      `http://localhost:8081/api/admin/pizzas/${pizzaId}/image`,
      {
        method: "POST",
        headers: getAuthHeaders(false),
        body: formData,
      }
    );

    if (!response.ok) {
      const message = await response.text();
      throw new Error(message || "Erreur lors de l'envoi de l'image.");
    }
  };

  // Supprimer l'image actuelle
  const supprimerImage = async (pizzaId) => {
    const response = await fetch(
      `http://localhost:8081/api/admin/pizzas/${pizzaId}/image`,
      {
        method: "DELETE",
        headers: getAuthHeaders(false),
      }
    );

    if (!response.ok) {
      const message = await response.text();
      throw new Error(message || "Erreur lors de la suppression de l'image.");
    }
  };

  // Sélectionner ou désélectionner une garniture
  const handleGarnitureChange = (idGarniture) => {
    const id = Number(idGarniture);

    setNouvellePizza((ancienne) => {
      const dejaSelectionnee = ancienne.garnitureIds.includes(id);

      return {
        ...ancienne,
        garnitureIds: dejaSelectionnee
          ? ancienne.garnitureIds.filter((gId) => gId !== id)
          : [...ancienne.garnitureIds, id],
      };
    });
  };

  // Ajouter ou modifier une pizza
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur("");

    if (!nouvellePizza.nom.trim()) {
      setErreur("Le nom de la pizza est obligatoire.");
      return;
    }

    if (
      nouvellePizza.prixBase === "" ||
      !Number.isFinite(Number(nouvellePizza.prixBase)) ||
      Number(nouvellePizza.prixBase) <= 0
    ) {
      setErreur("Veuillez saisir un prix supérieur à zéro.");
      return;
    }

    const pizzaData = {
      nom: nouvellePizza.nom.trim(),
      description: nouvellePizza.description.trim(),
      prixBase: Number(nouvellePizza.prixBase),
      disponible: nouvellePizza.disponible,
      garnitureIds: nouvellePizza.garnitureIds,
    };

    setEnregistrement(true);

    try {
      const estModification = pizzaEnModification !== null;

      const url = estModification
        ? `http://localhost:8081/api/admin/pizzas/${pizzaEnModification.idPizza}`
        : "http://localhost:8081/api/admin/pizzas";

      const response = await fetch(url, {
        method: estModification ? "PUT" : "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(pizzaData),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(
          message ||
            (estModification
              ? "Erreur lors de la modification de la pizza."
              : "Erreur lors de l'ajout de la pizza.")
        );
      }

      const pizzaEnregistree = await response.json();

      // L'image est envoyée séparément, après la création ou modification.
      if (imageSelectionnee) {
        await envoyerImage(pizzaEnregistree.idPizza, imageSelectionnee);
      } else if (imageASupprimer && estModification) {
        await supprimerImage(pizzaEnregistree.idPizza);
      }

      setModalOuvert(false);
      setPizzaEnModification(null);
      setImageSelectionnee(null);
      setApercuImage("");
      setImageASupprimer(false);

      afficherToast(
        estModification
          ? `La pizza "${pizzaData.nom}" a été modifiée avec succès !`
          : `La pizza "${pizzaData.nom}" a été ajoutée avec succès !`
      );

      await chargerPizzas();
    } catch (error) {
      console.error(error);
      setErreur(
        error.message || "Une erreur est survenue lors de l'enregistrement."
      );
    } finally {
      setEnregistrement(false);
    }
  };

  // Fermer le formulaire
  const fermerModal = () => {
    if (enregistrement) return;

    setModalOuvert(false);
    setPizzaEnModification(null);
    setImageSelectionnee(null);
    setApercuImage("");
    setImageASupprimer(false);
    setErreur("");
  };

  // Ouvrir la confirmation de suppression
  const demanderSuppression = (pizza) => {
    setPizzaASupprimer(pizza);
  };

  // Confirmer la suppression
  const confirmerSuppression = async () => {
    if (!pizzaASupprimer) return;

    setSuppressionEnCours(true);

    try {
      const response = await fetch(
        `http://localhost:8081/api/admin/pizzas/${pizzaASupprimer.idPizza}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(
          message || "Erreur lors de la suppression de la pizza."
        );
      }

      const nomPizza = pizzaASupprimer.nom;

      setPizzaASupprimer(null);
      afficherToast(`La pizza "${nomPizza}" a été supprimée avec succès !`);

      await chargerPizzas();
    } catch (error) {
      console.error(error);
      afficherToast(
        error.message || "Impossible de supprimer cette pizza.",
        "error"
      );
    } finally {
      setSuppressionEnCours(false);
    }
  };

  return (
    <div className="pizzas-admin-page">
      {showLogoutConfirm && (
        <ConfirmLogout
          onConfirm={confirmLogout}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`pizza-toast ${toast.type === "error" ? "pizza-toast-error" : "pizza-toast-success"}`}
          role="status"
          aria-live="polite"
        >
          {toast.message}
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Fermer la notification"
            className="pizza-toast-close"
          >
            ×
          </button>
        </div>
      )}

      {/* Header */}
      <header className="pizzas-admin-header">
        <div className="pizzas-admin-brand">
          <img
            src="/Logo.jpg"
            alt="Logo Pizza Pete's"
            className="pizzas-admin-logo"
          />
          <h2>Espace administratif</h2>
        </div>

        <button
          type="button"
          className="pizzas-admin-logout"
          onClick={() => setShowLogoutConfirm(true)}
        >
          Déconnexion
        </button>
      </header>

      {/* Contenu principal */}
      <main className="gestion-pizzas-page">
        <button
          type="button"
          className="back-button"
          onClick={() => navigate(-1)}
        >
          ← Retour
        </button>

        <div className="gestion-pizzas-header">
          <div>
            <span className="gestion-pizzas-eyebrow">
              GESTION DU CATALOGUE
            </span>

            <h1>Catalogue des pizzas</h1>
            <div className="gestion-pizzas-title-line"></div>

            <p>
              Consultez et gérez les pizzas proposées par Pizza Pete's.
            </p>
          </div>

          <button
            type="button"
            className="ajouter-pizza-button"
            onClick={ajouterPizza}
          >
            + Ajouter une pizza
          </button>
        </div>

        {erreur && !modalOuvert && (
          <div className="gestion-pizzas-error" role="alert">
            {erreur}
          </div>
        )}

        {/* Catalogue */}
        <section className="gestion-pizzas-table-container">
          {chargement ? (
            <p className="gestion-pizzas-message">
              Chargement du catalogue...
            </p>
          ) : pizzas.length === 0 ? (
            <div className="gestion-pizzas-empty">
              <h2>Aucune pizza disponible</h2>
              <p>
                Le catalogue ne contient actuellement aucune pizza.
              </p>
            </div>
          ) : (
            <div className="gestion-pizzas-table-scroll">
              <table className="gestion-pizzas-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Image</th>
                    <th>Nom</th>
                    <th>Description</th>
                    <th>Prix de base</th>
                    <th>Prix total</th>
                    <th>Disponibilité</th>
                    <th className="pizza-actions-heading">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {pizzas.map((pizza) => (
                    <tr key={pizza.idPizza}>
                      <td>{pizza.idPizza}</td>

                      <td>
                        {pizza.imageUrl ? (
                          <img
                            src={getImageUrl(pizza.imageUrl)}
                            alt={pizza.nom}
                            className="pizza-catalogue-image"
                          />
                        ) : (
                          <span className="pizza-no-image">Aucune image</span>
                        )}
                      </td>

                      <td className="pizza-name">{pizza.nom}</td>

                      <td>
                        {pizza.description || "Aucune description"}
                      </td>

                      <td>{formatPrix(pizza.prixBase)}</td>

                      <td>
                        <strong>
                          {formatPrix(calculerPrixTotal(pizza))}
                        </strong>
                      </td>

                      <td>
                        <span
                          className={
                            pizza.disponible
                              ? "pizza-availability available"
                              : "pizza-availability unavailable"
                          }
                        >
                          {pizza.disponible
                            ? "Disponible"
                            : "Indisponible"}
                        </span>
                      </td>

                      <td className="pizza-actions">
                        <button
                          type="button"
                          className="modifier-pizza-button"
                          onClick={() => modifierPizza(pizza)}
                          disabled={suppressionEnCours}
                          title="Modifier cette pizza"
                        >
                          Modifier
                        </button>

                        <button
                          type="button"
                          className="supprimer-pizza-button"
                          onClick={() => demanderSuppression(pizza)}
                          disabled={suppressionEnCours}
                          title="Supprimer cette pizza"
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Modal ajout / modification */}
      {modalOuvert && (
        <div className="pizza-modal-overlay">
          <div
            className="pizza-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pizza-modal-title"
          >
            <div className="pizza-modal-header">
              <h2 id="pizza-modal-title">
                {pizzaEnModification
                  ? "Modifier une pizza"
                  : "Ajouter une pizza"}
              </h2>

              <button
                type="button"
                className="pizza-modal-close"
                onClick={fermerModal}
                disabled={enregistrement}
                aria-label="Fermer"
              >
                ×
              </button>
            </div>

            <form className="pizza-form" onSubmit={handleSubmit}>
              {erreur && (
                <div className="gestion-pizzas-error" role="alert">
                  {erreur}
                </div>
              )}

              <div className="pizza-form-group">
                <label htmlFor="nom">Nom de la pizza *</label>
                <input
                  id="nom"
                  name="nom"
                  type="text"
                  value={nouvellePizza.nom}
                  onChange={handleChange}
                  placeholder="Ex : Margherita"
                  maxLength="100"
                  required
                />
              </div>

              <div className="pizza-form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={nouvellePizza.description}
                  onChange={handleChange}
                  placeholder="Description de la pizza..."
                  rows="3"
                />
              </div>

              {/* Image de la pizza */}
              <div className="pizza-form-group">
                <label htmlFor="imagePizza">Image de la pizza</label>

                {(apercuImage || (pizzaEnModification?.imageUrl && !imageASupprimer)) && (
                  <div className="pizza-image-preview-container">
                    <img
                      src={apercuImage || getImageUrl(pizzaEnModification.imageUrl)}
                      alt="Aperçu de la pizza"
                      className="pizza-image-preview"
                    />
                  </div>
                )}

                <input
                  id="imagePizza"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  disabled={enregistrement}
                />
                <small className="pizza-image-help">
                  JPG, PNG ou WEBP — 5 Mo maximum.
                  {pizzaEnModification?.imageUrl && !imageASupprimer
                    ? " Choisir une nouvelle image remplacera l'ancienne."
                    : ""}
                </small>

                {pizzaEnModification?.imageUrl && !imageASupprimer && !imageSelectionnee && (
                  <button
                    type="button"
                    className="pizza-image-delete-button"
                    onClick={() => setImageASupprimer(true)}
                    disabled={enregistrement}
                  >
                    Supprimer l'image actuelle
                  </button>
                )}

                {imageASupprimer && (
                  <p className="pizza-image-delete-notice">
                    L'image actuelle sera supprimée après l'enregistrement.
                    <button
                      type="button"
                      onClick={() => setImageASupprimer(false)}
                      className="pizza-image-undo-button"
                    >
                      Annuler
                    </button>
                  </p>
                )}
              </div>

              <div className="pizza-form-group">
                <label htmlFor="prixBase">Prix de base (DT) *</label>
                <input
                  id="prixBase"
                  name="prixBase"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={nouvellePizza.prixBase}
                  onChange={handleChange}
                  placeholder="Ex : 12.500"
                  required
                />
              </div>

              {/* Garnitures */}
              <div className="pizza-form-group">
                <label>Garnitures disponibles</label>

                {chargementGarnitures ? (
                  <p>Chargement des garnitures...</p>
                ) : erreurGarnitures ? (
                  <p className="garniture-error">
                    {erreurGarnitures}
                  </p>
                ) : garnitures.length === 0 ? (
                  <p>Aucune garniture disponible.</p>
                ) : (
                  <div className="garnitures-selection">
                    {garnitures.map((garniture) => (
                      <label
                        key={garniture.idGarniture}
                        className="garniture-option"
                      >
                        <input
                          type="checkbox"
                          checked={nouvellePizza.garnitureIds.includes(
                            Number(garniture.idGarniture)
                          )}
                          onChange={() =>
                            handleGarnitureChange(garniture.idGarniture)
                          }
                        />

                        <span>{garniture.nom}</span>

                        <span className="garniture-prix">
                          + {formatPrix(garniture.prix)}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Récapitulatif du prix */}
              <div className="pizza-price-summary">
                <div className="pizza-price-row">
                  <span>Prix de base</span>
                  <strong>{formatPrix(nouvellePizza.prixBase)}</strong>
                </div>

                <div className="pizza-price-row pizza-price-supplements">
                  <span>Suppléments garnitures</span>
                  <strong>
                    + {formatPrix(
                      prixTotalFormulaire -
                      (Number(nouvellePizza.prixBase) || 0)
                    )}
                  </strong>
                </div>

                <div className="pizza-price-total">
                  <strong>Prix total calculé</strong>
                  <strong>{formatPrix(prixTotalFormulaire)}</strong>
                </div>
              </div>

              <div className="pizza-form-group pizza-form-checkbox">
                <input
                  id="disponible"
                  name="disponible"
                  type="checkbox"
                  checked={nouvellePizza.disponible}
                  onChange={handleChange}
                />
                <label htmlFor="disponible">
                  Pizza disponible
                </label>
              </div>

              <div className="pizza-form-actions">
                <button
                  type="button"
                  className="pizza-cancel-button"
                  onClick={fermerModal}
                  disabled={enregistrement}
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="pizza-save-button"
                  disabled={enregistrement}
                >
                  {enregistrement
                    ? "Enregistrement..."
                    : pizzaEnModification
                      ? "Enregistrer les modifications"
                      : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation de suppression */}
      {pizzaASupprimer && (
        <div
          className="pizza-modal-overlay"
          onClick={() => {
            if (!suppressionEnCours) setPizzaASupprimer(null);
          }}
        >
          <div
            className="pizza-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-pizza-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pizza-modal-header">
              <h2 id="delete-pizza-title">
                Confirmer la suppression
              </h2>
            </div>

            <p>
              Voulez-vous vraiment supprimer la pizza{" "}
              <strong>{pizzaASupprimer.nom}</strong> ?
            </p>

            <p>Cette action est définitive.</p>

            <div className="pizza-form-actions">
              <button
                type="button"
                className="pizza-cancel-button"
                onClick={() => setPizzaASupprimer(null)}
                disabled={suppressionEnCours}
              >
                Annuler
              </button>

              <button
                type="button"
                className="supprimer-pizza-button"
                onClick={confirmerSuppression}
                disabled={suppressionEnCours}
              >
                {suppressionEnCours ? "Suppression..." : "Confirmer"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="pizzas-admin-footer">
        <p>© 2026 Pizza Pete's - Tous droits réservés.</p>
        <p>Contact : pizzapetes@gmail.com</p>
      </footer>
    </div>
  );
}

export default GestionPizzas;
