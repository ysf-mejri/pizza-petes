
import { useEffect, useState } from 'react';
import '../styles/OptionsPersonnalisation.css';
import {
  tailleAPI,
  pateAPI,
  garnitureAPI
} from '../services/api';

function OptionsPersonnalisation() {
  const [categorie, setCategorie] = useState('tailles');

  const [options, setOptions] = useState({
    tailles: [],
    pates: [],
    garnitures: []
  });

  const [nouvelleOption, setNouvelleOption] = useState('');
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');
  const [operationEnCours, setOperationEnCours] = useState(false);

  const categories = [
    { id: 'tailles', nom: 'Tailles' },
    { id: 'pates', nom: 'Types de pâte' },
    { id: 'garnitures', nom: 'Garnitures' }
  ];

  const APIs = {
    tailles: tailleAPI,
    pates: pateAPI,
    garnitures: garnitureAPI
  };

  // Récupérer les options depuis le backend
  const chargerOptions = async () => {
    setChargement(true);
    setErreur('');

    try {
      const [tailles, pates, garnitures] = await Promise.all([
        tailleAPI.getAll(),
        pateAPI.getAll(),
        garnitureAPI.getAll()
      ]);

      setOptions({
        tailles: tailles || [],
        pates: pates || [],
        garnitures: garnitures || []
      });

      return true;
    } catch (error) {
      console.error('Erreur de chargement :', error);
      setErreur(
        'Impossible de charger les options. Vérifiez que le backend fonctionne.'
      );
      return false;
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    chargerOptions();
  }, []);

  // Récupérer l'identifiant selon la catégorie
  const obtenirId = (option) => {
    if (categorie === 'tailles') return option.idTaille ?? option.id;
    if (categorie === 'pates') return option.idPate ?? option.id;
    return option.idGarniture ?? option.id;
  };

  // Ajouter une option
  const ajouterOption = async (e) => {
    e.preventDefault();

    const valeur = nouvelleOption.trim();

    if (!valeur) {
      setErreur('Veuillez saisir une option.');
      return;
    }

    const existeDeja = options[categorie].some(
      (option) =>
        option.nom?.toLowerCase() === valeur.toLowerCase()
    );

    if (existeDeja) {
      setErreur('Cette option existe déjà.');
      return;
    }

    let donnees;

    if (categorie === 'tailles') {
      donnees = {
        nom: valeur,
        supplement: 0
      };
    } else if (categorie === 'pates') {
      donnees = {
        nom: valeur,
        supplement: 0
      };
    } else {
      donnees = {
        nom: valeur,
        prix: 0,
        disponible: true
      };
    }

    try {
      setOperationEnCours(true);
      setErreur('');
      setMessage('');

      await APIs[categorie].add(donnees);

      const succes = await chargerOptions();

      if (succes) {
        setNouvelleOption('');
        setMessage('Option ajoutée avec succès !');
      }
    } catch (error) {
      console.error("Erreur lors de l'ajout :", error);
      setErreur("Erreur lors de l'ajout. Vérifiez les données et le backend.");
    } finally {
      setOperationEnCours(false);
    }
  };

  // Supprimer une option
  const supprimerOption = async (option) => {
    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer "${option.nom}" ?`
    );

    if (!confirmation) return;

    try {
      setOperationEnCours(true);
      setErreur('');
      setMessage('');

      const id = obtenirId(option);

      if (id === undefined || id === null) {
        throw new Error("Identifiant de l'option introuvable.");
      }

      await APIs[categorie].delete(id);

      const succes = await chargerOptions();

      if (succes) {
        setMessage('Option supprimée avec succès !');
      }
    } catch (error) {
      console.error('Erreur lors de la suppression :', error);
      setErreur('Erreur lors de la suppression de cette option.');
    } finally {
      setOperationEnCours(false);
    }
  };

  const categorieActive = categories.find(
    (cat) => cat.id === categorie
  );

  return (
    <section className="options-page">

      {/* En-tête */}
      <div className="options-heading">
        <h2>Personnalisation des pizzas</h2>
        <p>
          Gérez les différentes options proposées aux clients.
        </p>
      </div>

      {/* Catégories */}
      <div className="options-tabs">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={
              categorie === cat.id
                ? 'options-tab active'
                : 'options-tab'
            }
            onClick={() => {
              setCategorie(cat.id);
              setNouvelleOption('');
              setErreur('');
              setMessage('');
            }}
          >
            {cat.nom}
          </button>
        ))}
      </div>

      {/* Carte principale */}
      <div className="card options-card">

        <div className="options-card-heading">
          <div>
            <h3>{categorieActive.nom}</h3>
            <p>
              {options[categorie].length} option(s) disponible(s)
            </p>
          </div>
        </div>

        {/* Messages */}
        {erreur && (
          <p className="options-empty" role="alert">
            {erreur}
          </p>
        )}

        {message && (
          <p className="options-success" role="status">
            {message}
          </p>
        )}

        {/* Formulaire d'ajout */}
        <form className="options-form" onSubmit={ajouterOption}>
          <input
            type="text"
            className="input"
            placeholder="Saisir une nouvelle option..."
            value={nouvelleOption}
            onChange={(e) => {
              setNouvelleOption(e.target.value);
              setErreur('');
              setMessage('');
            }}
            disabled={operationEnCours}
          />

          <button
            type="submit"
            className="btn"
            disabled={operationEnCours}
          >
            {operationEnCours ? 'Veuillez patienter...' : '+ Ajouter'}
          </button>
        </form>

        {/* Liste des options */}
        <div className="options-list">

          {chargement ? (
            <p className="options-empty">
              Chargement des options...
            </p>
          ) : (
            <>
              {options[categorie].map((option, index) => (
                <div
                  className="option-item"
                  key={obtenirId(option) ?? `${categorie}-${index}`}
                >
                  <div className="option-name">
                    <span className="option-number">
                      {index + 1}
                    </span>

                    <span>{option.nom}</span>
                  </div>

                  <button
                    type="button"
                    className="btn btn-danger option-delete-btn"
                    onClick={() => supprimerOption(option)}
                    disabled={operationEnCours}
                  >
                    Supprimer
                  </button>
                </div>
              ))}

              {options[categorie].length === 0 && (
                <p className="options-empty">
                  Aucune option disponible dans cette catégorie.
                </p>
              )}
            </>
          )}

        </div>
      </div>
    </section>
  );
}

export default OptionsPersonnalisation;
