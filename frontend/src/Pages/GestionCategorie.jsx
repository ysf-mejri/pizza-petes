
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { tailleAPI, pateAPI, garnitureAPI } from "../services/api";
import { deconnecter } from "../utils/deconnexion";
import OptionFormModal from "./OptionFormModal";
import ConfirmLogout from "./ConfirmLogout";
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

  // Ouvrir la fenêtre de confirmation
  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  // Déconnexion uniquement après confirmation
  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    deconnecter();
    navigate("/login");
  };

  // Charger les options de la catégorie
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
      } else {
        await config.api.add(donnees);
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

  const supprimerOption = async (option) => {
    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer « ${option.nom} » ?`
    );

    if (!confirmation) return;

    try {
      const id = option[config.idField];
      await config.api.delete(id);
      await chargerOptions();
    } catch (error) {
      console.error(error);
      setErreur("La suppression a échoué. Veuillez réessayer.");
    }
  };

  if (!config) {
    return <p>Catégorie introuvable.</p>;
  }

  return (
    <div className="categorie-admin-page">

      {/* Fenêtre de confirmation */}
      {showLogoutConfirm && (
        <ConfirmLogout
          onConfirm={confirmLogout}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}

      {/* En-tête administratif */}
      <header className="categorie-admin-header">
        <div className="categorie-admin-brand">
          <img
            src="/Logo.jpg"
            alt="Logo Pizza Pete's"
            className="categorie-admin-logo"
          />

          <h2>Espace administratif</h2>
        </div>

        <button
          type="button"
          className="categorie-admin-logout"
          onClick={handleLogout}
        >
          Déconnexion
        </button>
      </header>

      {/* Contenu principal */}
      <main className="gestion-categorie-page">

        <button
          type="button"
          className="retour-button"
          onClick={onRetour}
        >
          ← Retour aux catégories
        </button>

        <div className="gestion-categorie-header">
          <div>
            <span className="gestion-eyebrow">
              OPTIONS PERSONNALISÉES
            </span>

            <h1>{config.titre}</h1>

            <div className="gestion-title-line"></div>

            <p>
              Consultez et gérez les éléments de cette catégorie.
            </p>
          </div>

          <button
            type="button"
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
            <p className="gestion-message">
              Chargement des données...
            </p>
          ) : options.length === 0 ? (
            <div className="gestion-empty">
              <h2>Aucun élément pour le moment</h2>

              <p>
                Commencez par ajouter le premier élément de cette catégorie.
              </p>

              <button type="button" onClick={ouvrirAjout}>
                Ajouter un élément
              </button>
            </div>
          ) : (
            <div className="gestion-table-scroll">
              <table className="gestion-table">
                <thead>
                  <tr>
                    {config.columns.map((column) => (
                      <th key={column.name}>
                        {column.label}
                      </th>
                    ))}

                    <th className="actions-heading">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {options.map((option) => (
                    <tr key={option[config.idField]}>
                      {config.columns.map((column) => (
                        <td key={column.name}>
                          {column.type === "availability" ? (
                            <span
                              className={
                                option.disponible
                                  ? "availability available"
                                  : "availability unavailable"
                              }
                            >
                              {option.disponible
                                ? "Disponible"
                                : "Indisponible"}
                            </span>
                          ) : (
                            `${option[column.name] ?? ""}${column.suffix || ""}`
                          )}
                        </td>
                      ))}

                      <td className="gestion-actions">
                        <button
                          type="button"
                          className="modifier-button"
                          onClick={() => ouvrirModification(option)}
                        >
                          Modifier
                        </button>

                        <button
                          type="button"
                          className="supprimer-button"
                          onClick={() => supprimerOption(option)}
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
                ? "Modifier l'élément"
                : "Ajouter un élément"
            }
            categorie={categorie}
            fields={config.fields}
            initialData={optionEnModification}
            onSave={enregistrerOption}
            onClose={fermerModal}
            loading={operationEnCours}
          />
        )}
      </main>

      {/* Pied de page */}
      <footer className="categorie-admin-footer">
        <p>© 2026 Pizza Pete's - Tous droits réservés.</p>
        <p>Contact : pizzapetes@gmail.com</p>
      </footer>

    </div>
  );
}

export default GestionCategorie;
