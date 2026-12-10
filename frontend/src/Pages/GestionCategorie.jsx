import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { tailleAPI, pateAPI, garnitureAPI } from "../services/api";
import { deconnecter } from "../utils/deconnexion";
import OptionFormModal from "./OptionFormModal";
import ConfirmLogout from "./ConfirmLogout";
import Toast from "./Toast";
import "./GestionCategorie.css";

const configurations = {
  tailles: {
    titre: "Gestion des tailles",
    api: tailleAPI,
    idField: "idTaille",
    fields: [
      {
        name: "nom",
        label: "Nom de la taille",
        type: "text",
        placeholder: "Ex. : Moyenne",
      },
      {
        name: "supplement",
        label: "Supplément (DT)",
        type: "number",
        placeholder: "Ex. : 2.00",
      },
    ],
    columns: [
      { name: "nom", label: "Nom" },
      { name: "supplement", label: "Supplément", suffix: " DT" },
    ],
  },

  pates: {
    titre: "Gestion des pâtes",
    api: pateAPI,
    idField: "idPate",
    fields: [
      {
        name: "nom",
        label: "Nom de la pâte",
        type: "text",
        placeholder: "Ex. : Pâte fine",
      },
      {
        name: "supplement",
        label: "Supplément (DT)",
        type: "number",
        placeholder: "Ex. : 1.50",
      },
    ],
    columns: [
      { name: "nom", label: "Nom" },
      { name: "supplement", label: "Supplément", suffix: " DT" },
    ],
  },

  garnitures: {
    titre: "Gestion des garnitures",
    api: garnitureAPI,
    idField: "idGarniture",
    fields: [
      {
        name: "nom",
        label: "Nom de la garniture",
        type: "text",
        placeholder: "Ex. : Mozzarella",
      },
      {
        name: "prix",
        label: "Prix (DT)",
        type: "number",
        placeholder: "Ex. : 3.00",
      },
      {
        name: "disponible",
        label: "Garniture disponible",
        type: "checkbox",
      },
    ],
    columns: [
      { name: "nom", label: "Nom" },
      { name: "prix", label: "Prix", suffix: " DT" },
      {
        name: "disponible",
        label: "Disponibilité",
        type: "availability",
      },
    ],
  },
};

function GestionCategorie({ categorie, onRetour }) {
  const navigate = useNavigate();
  const config = configurations[categorie];

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [options, setOptions] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [modalOuverte, setModalOuverte] = useState(false);
  const [optionEnModification, setOptionEnModification] = useState(null);
  const [operationEnCours, setOperationEnCours] = useState(false);
  const [optionASupprimer, setOptionASupprimer] = useState(null);

  // Toast notification
  const [toastMessage, setToastMessage] = useState("");

  const afficherToast = (message) => {
    setToastMessage(message);
  };

  const handleLogout = () => setShowLogoutConfirm(true);

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    deconnecter();
    navigate("/login");
  };

  const chargerOptions = async () => {
    if (!config) return;

    setChargement(true);
    setErreur("");

    try {
      const resultat = await config.api.getAll();
      setOptions(Array.isArray(resultat) ? resultat : []);
    } catch (error) {
      console.error(error);
      setErreur(
        "Impossible de charger les données. Vérifiez la connexion au serveur."
      );
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    chargerOptions();
  }, [categorie]);

  const ouvrirAjout = () => {
    setOptionEnModification(null);
    setModalOuverte(true);
  };

  const ouvrirModification = (option) => {
    setOptionEnModification(option);
    setModalOuverte(true);
  };

  const fermerModal = () => {
    if (operationEnCours) return;

    setModalOuverte(false);
    setOptionEnModification(null);
  };

  const enregistrerOption = async (donnees) => {
    setOperationEnCours(true);
    setErreur("");

    try {
      if (optionEnModification) {
        const id = optionEnModification[config.idField];
        await config.api.update(id, donnees);
        afficherToast("L'option a été modifiée avec succès !");
      } else {
        await config.api.add(donnees);
        afficherToast("L'option a été ajoutée avec succès !");
      }

      setModalOuverte(false);
      setOptionEnModification(null);

      await chargerOptions();
    } catch (error) {
      console.error(error);
      setErreur(
        "L'enregistrement a échoué. Vérifiez les données et réessayez."
      );
    } finally {
      setOperationEnCours(false);
    }
  };

  const demanderSuppression = (option) => {
    setOptionASupprimer(option);
  };

  const confirmerSuppression = async () => {
    if (!optionASupprimer) return;

    try {
      const id = optionASupprimer[config.idField];

      await config.api.delete(id);

      setOptionASupprimer(null);
      afficherToast("L'option a été supprimée avec succès !");

      await chargerOptions();
    } catch (error) {
      console.error(error);
      setErreur("La suppression a échoué. Veuillez réessayer.");
      setOptionASupprimer(null);
    }
  };

  if (!config) return <p>Catégorie introuvable.</p>;

  return (
    <div className="categorie-admin-page">

      {toastMessage && (
        <Toast
          key={toastMessage}
          message={toastMessage}
          title="Opération réussie !"
        />
      )}

      {showLogoutConfirm && (
        <ConfirmLogout
          onConfirm={confirmLogout}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}

      <header className="categorie-admin-header">
        <div className="categorie-admin-brand">
          {/* Conserve ici le contenu de ton header original */}
        </div>

        <button
          className="categorie-admin-logout"
          onClick={handleLogout}
        >
          Déconnexion
        </button>
      </header>

      <main className="gestion-categorie-page">

        <button className="retour-button" onClick={onRetour}>
          ← Retour aux catégories
        </button>

        <div className="gestion-categorie-header">
          <div>
            <span className="gestion-eyebrow">PIZZA PETE'S</span>
            <h1>{config.titre}</h1>
            <div className="gestion-title-line"></div>
            <p>Gérez les options de personnalisation.</p>
          </div>

          <button
            className="ajouter-option-button"
            onClick={ouvrirAjout}
          >
            + Ajouter
          </button>
        </div>

        {erreur && (
          <div className="gestion-error" role="alert">
            {erreur}
          </div>
        )}

        <section className="gestion-table-container">

          {chargement ? (
            <p className="gestion-message">Chargement...</p>
          ) : options.length === 0 ? (
            <div className="gestion-empty">
              <h2>Aucune option disponible</h2>
              <p>Commencez par ajouter une nouvelle option.</p>
              <button onClick={ouvrirAjout}>
                + Ajouter une option
              </button>
            </div>
          ) : (
            <div className="gestion-table-scroll">
              <table className="gestion-table">
                <thead>
                  <tr>
                    {config.columns.map((column) => (
                      <th key={column.name}>{column.label}</th>
                    ))}
                    <th className="actions-heading">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {options.map((option) => (
                    <tr key={option[config.idField]}>
                      {config.columns.map((column) => (
                        <td key={column.name}>
                          {column.type === "availability" ? (
                            <span
                              className={`availability ${
                                option[column.name]
                                  ? "available"
                                  : "unavailable"
                              }`}
                            >
                              {option[column.name]
                                ? "Disponible"
                                : "Indisponible"}
                            </span>
                          ) : (
                            `${option[column.name] ?? ""}${
                              column.suffix || ""
                            }`
                          )}
                        </td>
                      ))}

                      <td className="gestion-actions">
                        <button
                          className="modifier-button"
                          onClick={() => ouvrirModification(option)}
                        >
                          Modifier
                        </button>

                        <button
                          className="supprimer-button"
                          onClick={() => demanderSuppression(option)}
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

        {modalOuverte && (
          <OptionFormModal
            titre={
              optionEnModification
                ? `Modifier ${config.titre.toLowerCase()}`
                : `Ajouter ${config.titre.toLowerCase()}`
            }
            categorie={categorie}
            fields={config.fields}
            initialData={optionEnModification}
            onSave={enregistrerOption}
            onClose={fermerModal}
            loading={operationEnCours}
          />
        )}

        {optionASupprimer && (
          <div
            className="option-modal-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setOptionASupprimer(null);
              }
            }}
          >
            <section
              className="option-modal option-delete-modal"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-option-title"
            >
              <header className="option-modal-header">
                <div>
                  <span className="option-modal-eyebrow">
                    PIZZA PETE'S
                  </span>

                  <h2 id="delete-option-title">
                    Confirmer la suppression
                  </h2>

                  <div className="option-modal-title-line"></div>
                </div>
              </header>

              <p className="option-delete-message">
                Voulez-vous vraiment supprimer{" "}
                <strong>« {optionASupprimer.nom} »</strong> ?
              </p>

              <p className="option-delete-warning">
                Cette action est irréversible.
              </p>

              <footer className="option-modal-actions">
                <button
                  type="button"
                  className="option-cancel-button"
                  onClick={() => setOptionASupprimer(null)}
                >
                  Annuler
                </button>

                <button
                  type="button"
                  className="option-delete-confirm-button"
                  onClick={confirmerSuppression}
                >
                  Supprimer
                </button>
              </footer>
            </section>
          </div>
        )}

      </main>

      <footer className="categorie-admin-footer">
        <p>© Pizza Pete's - Administration</p>
      </footer>
    </div>
  );
}

export default GestionCategorie;