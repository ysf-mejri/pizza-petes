
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { deconnecter } from "../utils/deconnexion";
import ConfirmLogout from "./ConfirmLogout";
import "./GestionPizzas.css";

function GestionPizzas() {
  const navigate = useNavigate();

  const [pizzas, setPizzas] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");

  // Confirmation de déconnexion
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    deconnecter();
    navigate("/login");
  };

  // Garnitures
  const [garnitures, setGarnitures] = useState([]);
  const [chargementGarnitures, setChargementGarnitures] = useState(false);
  const [erreurGarnitures, setErreurGarnitures] = useState("");

  // Formulaire
  const [modalOuvert, setModalOuvert] = useState(false);
  const [enregistrement, setEnregistrement] = useState(false);
  const [pizzaEnModification, setPizzaEnModification] = useState(null);

  // Suppression
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);

  const [nouvellePizza, setNouvellePizza] = useState({
    nom: "",
    description: "",
    prixBase: "",
    disponible: true,
    garnitureIds: [],
  });

  const getToken = () =>
    localStorage.getItem("token") ||
    localStorage.getItem("jwt") ||
    localStorage.getItem("accessToken") ||
    sessionStorage.getItem("token") ||
    sessionStorage.getItem("jwt") ||
    sessionStorage.getItem("accessToken");

  const getAuthHeaders = () => {
    const token = getToken();

    if (!token) {
      throw new Error("Token introuvable. Veuillez vous reconnecter.");
    }

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  // US-22 : Charger le catalogue
  const chargerPizzas = async () => {
    setChargement(true);
    setErreur("");

    try {
      const response = await fetch(
        "http://localhost:8080/api/admin/pizzas",
        {
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error("Impossible de récupérer le catalogue.");
      }

      const data = await response.json();
      setPizzas(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      setErreur(
        "Impossible de charger le catalogue. Vérifiez la connexion au serveur."
      );
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    chargerPizzas();
  }, []);

  // Charger les garnitures disponibles
  const chargerGarnitures = async () => {
    setChargementGarnitures(true);
    setErreurGarnitures("");

    try {
      const response = await fetch(
        "http://localhost:8080/api/garnitures",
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

      const garnituresDisponibles = Array.isArray(data)
        ? data.filter((garniture) => garniture.disponible === true)
        : [];

      setGarnitures(garnituresDisponibles);
    } catch (error) {
      console.error("Erreur chargement garnitures :", error);
      setErreurGarnitures(error.message);
    } finally {
      setChargementGarnitures(false);
    }
  };

  useEffect(() => {
    chargerGarnitures();
  }, []);

  // US-23 : Ajouter une pizza
  const ajouterPizza = () => {
    setPizzaEnModification(null);

    setNouvellePizza({
      nom: "",
      description: "",
      prixBase: "",
      disponible: true,
      garnitureIds: [],
    });

    setErreur("");
    setSucces("");
    setModalOuvert(true);
  };

  // US-24 : Ouvrir le formulaire de modification
  const modifierPizza = (pizza) => {
    setPizzaEnModification(pizza);

    setNouvellePizza({
      nom: pizza.nom || "",
      description: pizza.description || "",
      prixBase: pizza.prixBase ?? "",
      disponible: pizza.disponible,
      garnitureIds: Array.isArray(pizza.garnitureIds)
        ? pizza.garnitureIds
        : [],
    });

    setErreur("");
    setSucces("");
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

  // Sélectionner ou désélectionner une garniture
  const handleGarnitureChange = (idGarniture) => {
    setNouvellePizza((ancienne) => {
      const dejaSelectionnee =
        ancienne.garnitureIds.includes(idGarniture);

      return {
        ...ancienne,
        garnitureIds: dejaSelectionnee
          ? ancienne.garnitureIds.filter(
              (id) => id !== idGarniture
            )
          : [...ancienne.garnitureIds, idGarniture],
      };
    });
  };

  // US-23 et US-24 : Enregistrer ou modifier une pizza
  const handleSubmit = async (e) => {
    e.preventDefault();

    setErreur("");
    setSucces("");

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
        ? `http://localhost:8080/api/admin/pizzas/${pizzaEnModification.idPizza}`
        : "http://localhost:8080/api/admin/pizzas";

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

      setModalOuvert(false);

      setSucces(
        estModification
          ? `La pizza "${pizzaData.nom}" a été modifiée avec succès !`
          : `La pizza "${pizzaData.nom}" a été ajoutée avec succès !`
      );

      setPizzaEnModification(null);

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
    setErreur("");
  };

  // US-25 : Supprimer une pizza
  const supprimerPizza = async (pizza) => {
    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer la pizza "${pizza.nom}" ?`
    );

    if (!confirmation) return;

    setErreur("");
    setSucces("");
    setSuppressionEnCours(true);

    try {
      const response = await fetch(
        `http://localhost:8080/api/admin/pizzas/${pizza.idPizza}`,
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

      setSucces(
        `La pizza "${pizza.nom}" a été supprimée avec succès !`
      );

      await chargerPizzas();
    } catch (error) {
      console.error("Erreur suppression pizza :", error);
      setErreur(
        error.message || "Impossible de supprimer cette pizza."
      );
    } finally {
      setSuppressionEnCours(false);
    }
  };

  return (
    <div className="pizzas-admin-page">

      {/* Confirmation de déconnexion */}
      {showLogoutConfirm && (
        <ConfirmLogout
          onConfirm={confirmLogout}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}

      {/* HEADER */}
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
          onClick={handleLogout}
        >
          Déconnexion
        </button>
      </header>

      {/* CONTENU PRINCIPAL */}
      <main className="gestion-pizzas-page">
        <button
          type="button"
          className="back-button"
          onClick={() => window.history.back()}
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

        {succes && (
          <div className="gestion-pizzas-success" role="status">
            {succes}
          </div>
        )}

        {/* CATALOGUE - US22 */}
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
                    <th>Nom</th>
                    <th>Description</th>
                    <th>Prix de base</th>
                    <th>Disponibilité</th>
                    <th className="pizza-actions-heading">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {pizzas.map((pizza) => (
                    <tr key={pizza.idPizza}>
                      <td>{pizza.idPizza}</td>
                      <td className="pizza-name">{pizza.nom}</td>
                      <td>
                        {pizza.description || "Aucune description"}
                      </td>
                      <td>
                        {Number(pizza.prixBase).toFixed(2)} DT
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
                          onClick={() => supprimerPizza(pizza)}
                          disabled={suppressionEnCours}
                          title="Supprimer cette pizza"
                        >
                          {suppressionEnCours
                            ? "Suppression..."
                            : "Supprimer"}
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

      {/* MODAL - US23 / US24 */}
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

              {/* Sélection des garnitures */}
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
                            garniture.idGarniture
                          )}
                          onChange={() =>
                            handleGarnitureChange(
                              garniture.idGarniture
                            )
                          }
                        />

                        <span>{garniture.nom}</span>

                        <span className="garniture-prix">
                          {Number(garniture.prix).toFixed(2)} DT
                        </span>
                      </label>
                    ))}
                  </div>
                )}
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

      {/* FOOTER */}
      <footer className="pizzas-admin-footer">
        <p>© 2026 Pizza Pete's - Tous droits réservés.</p>
        <p>Contact : pizzapetes@gmail.com</p>
      </footer>
    </div>
  );
}

export default GestionPizzas;
