
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    AlertCircle,
    ShoppingCart,
    X
} from "lucide-react";

import {
    tailleAPI,
    pateAPI,
    garnitureAPI
} from "../services/api";

import ClientPageHeader from "../components/HeadersFooter/ClientPageHeader";
import Footer from "../components/HeadersFooter/Footer";

import "./PersonnaliserPizza.css";

function PersonnaliserPizza() {
    const navigate = useNavigate();
    const location = useLocation();

    // Récupérer l'identifiant transmis depuis Menu ou Favoris
    const idPizzaTransmise = location.state?.idPizza;

    const [pizzas, setPizzas] = useState([]);
    const [tailles, setTailles] = useState([]);
    const [pates, setPates] = useState([]);
    const [garnitures, setGarnitures] = useState([]);

    const [pizzaSelectionnee, setPizzaSelectionnee] = useState(null);
    const [tailleSelectionnee, setTailleSelectionnee] = useState(null);
    const [pateSelectionnee, setPateSelectionnee] = useState(null);
    const [garnituresSelectionnees, setGarnituresSelectionnees] = useState([]);
    const [commentaire, setCommentaire] = useState("");

    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState("");

    // Gestion de la fenêtre de confirmation
    const [typeModal, setTypeModal] = useState(null);

    // ======================================
    // SÉLECTION D'UNE PIZZA
    // ======================================

    const selectionnerPizza = (pizza) => {
        setPizzaSelectionnee(pizza);
        setTailleSelectionnee(null);
        setPateSelectionnee(null);
        setCommentaire("");

        const garnituresDeBase = (pizza.garnitureIds || []).map(Number);

        setGarnituresSelectionnees(garnituresDeBase);
    };

    // ======================================
    // CHARGEMENT DES DONNÉES
    // ======================================

    useEffect(() => {
        const chargerDonnees = async () => {
            try {
                setChargement(true);
                setErreur("");

                const keys = ["token", "jwt", "accessToken"];
                let token = null;

                for (const key of keys) {
                    token =
                        localStorage.getItem(key) ||
                        sessionStorage.getItem(key);

                    if (token) break;
                }

                const response = await fetch(
                    "http://localhost:8080/api/admin/pizzas",
                    {
                        headers: token
                            ? { Authorization: `Bearer ${token}` }
                            : {},
                    }
                );

                if (!response.ok) {
                    throw new Error("Impossible de récupérer les pizzas.");
                }

                const pizzasData = await response.json();

                const [
                    taillesData,
                    patesData,
                    garnituresData
                ] = await Promise.all([
                    tailleAPI.getAll(),
                    pateAPI.getAll(),
                    garnitureAPI.getAll()
                ]);

                const pizzasDisponibles = Array.isArray(pizzasData)
                    ? pizzasData.filter((pizza) => pizza.disponible)
                    : [];

                setPizzas(pizzasDisponibles);
                setTailles(taillesData || []);
                setPates(patesData || []);

                setGarnitures(
                    (garnituresData || []).filter(
                        (garniture) => garniture.disponible
                    )
                );

                // Sélectionner automatiquement la pizza transmise
                if (idPizzaTransmise) {
                    const pizza = pizzasDisponibles.find(
                        (p) =>
                            Number(p.idPizza) === Number(idPizzaTransmise)
                    );

                    if (pizza) {
                        selectionnerPizza(pizza);
                    }
                }

            } catch (error) {
                console.error("Erreur de chargement :", error);
                setErreur(
                    "Impossible de charger les pizzas et les options. Vérifiez la connexion au serveur."
                );
            } finally {
                setChargement(false);
            }
        };

        chargerDonnees();
    }, [idPizzaTransmise]);

    // ======================================
    // SÉLECTION DES GARNITURES
    // ======================================

    const changerGarniture = (idGarniture) => {
        const id = Number(idGarniture);

        setGarnituresSelectionnees((anciennes) =>
            anciennes.includes(id)
                ? anciennes.filter((ancienneId) => ancienneId !== id)
                : [...anciennes, id]
        );
    };

    // ======================================
    // CALCUL DU PRIX TOTAL
    // ======================================

    const calculerPrixTotal = () => {
        if (!pizzaSelectionnee) return 0;

        const prixBase = Number(pizzaSelectionnee.prixBase || 0);

        const supplementTaille = Number(
            tailles.find(
                (taille) =>
                    Number(taille.idTaille) === Number(tailleSelectionnee)
            )?.supplement || 0
        );

        const supplementPate = Number(
            pates.find(
                (pate) =>
                    Number(pate.idPate) === Number(pateSelectionnee)
            )?.supplement || 0
        );

        const garnituresDeBase = (
            pizzaSelectionnee.garnitureIds || []
        ).map(Number);

        const supplementGarnitures = garnitures
            .filter((garniture) => {
                const id = Number(garniture.idGarniture);

                return (
                    garnituresSelectionnees.includes(id) &&
                    !garnituresDeBase.includes(id)
                );
            })
            .reduce(
                (total, garniture) =>
                    total + Number(garniture.prix || 0),
                0
            );

        return (
            prixBase +
            supplementTaille +
            supplementPate +
            supplementGarnitures
        );
    };

    // ======================================
    // FORMATAGE DU PRIX
    // ======================================

    const formatPrix = (prix) => {
        return `${Number(prix).toFixed(2)} DT`;
    };

    // ======================================
    // AJOUT AU PANIER : CONFIRMATION
    // ======================================

    const ajouterAuPanier = () => {
        if (!tailleSelectionnee || !pateSelectionnee) {
            setTypeModal("erreur");
            return;
        }

        const personnalisation = {
            pizza: pizzaSelectionnee,

            taille: tailles.find(
                (taille) =>
                    Number(taille.idTaille) === Number(tailleSelectionnee)
            ),

            pate: pates.find(
                (pate) =>
                    Number(pate.idPate) === Number(pateSelectionnee)
            ),

            garnitures: garnitures.filter((garniture) =>
                garnituresSelectionnees.includes(
                    Number(garniture.idGarniture)
                )
            ),

            commentaire: commentaire.trim(),
            prixTotal: calculerPrixTotal()
        };

        console.log(
            "Pizza préparée pour le panier :",
            personnalisation
        );

        setTypeModal("confirmation");
    };

    // ======================================
    // CONFIRMATION ET NAVIGATION
    // ======================================

    const confirmerChoix = () => {
        setTypeModal(null);
        navigate("/panier");
    };

    // ======================================
    // GESTION DES IMAGES
    // ======================================

    const obtenirImage = (imageUrl) => {
        if (!imageUrl) return null;

        if (imageUrl.startsWith("http")) {
            return imageUrl;
        }

        return `http://localhost:8080${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
    };

    // ======================================
    // AFFICHAGE DU CHARGEMENT
    // ======================================

    if (chargement) {
        return (
            <div className="personnalisation-loading">
                Chargement des pizzas...
            </div>
        );
    }

    if (erreur) {
        return (
            <div className="personnalisation-error">
                {erreur}
            </div>
        );
    }

    // ======================================
    // AFFICHAGE PRINCIPAL
    // ======================================

    return (
        <div className="personnalisation-page">

            <ClientPageHeader />

            {!pizzaSelectionnee ? (

                <section className="catalogue-personnalisation">

                    <h2>Choisissez votre pizza</h2>

                    {pizzas.length === 0 ? (
                        <p>Aucune pizza disponible pour le moment.</p>
                    ) : (
                        <div className="personnalisation-pizzas">

                            {pizzas.map((pizza) => (
                                <article
                                    className="pizza-choice-card"
                                    key={pizza.idPizza}
                                >
                                    {pizza.imageUrl && (
                                        <img
                                            src={obtenirImage(pizza.imageUrl)}
                                            alt={pizza.nom}
                                        />
                                    )}

                                    <h3>{pizza.nom}</h3>

                                    <p>{pizza.description}</p>

                                    <p className="pizza-choice-price">
                                        À partir de {formatPrix(pizza.prixBase)}
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => selectionnerPizza(pizza)}
                                    >
                                        Personnaliser
                                    </button>
                                </article>
                            ))}

                        </div>
                    )}

                </section>

            ) : (

                <section className="personnalisation-content">

                    <button
                        type="button"
                        className="changer-pizza-btn"
                        onClick={() => {
                            setPizzaSelectionnee(null);
                            setTailleSelectionnee(null);
                            setPateSelectionnee(null);
                            setGarnituresSelectionnees([]);
                            setCommentaire("");
                        }}
                    >
                        ← Changer de pizza
                    </button>

                    <div className="personnalisation-columns">

                        <div className="pizza-details">

                            {pizzaSelectionnee.imageUrl && (
                                <img
                                    src={obtenirImage(pizzaSelectionnee.imageUrl)}
                                    alt={pizzaSelectionnee.nom}
                                />
                            )}

                            <h2>{pizzaSelectionnee.nom}</h2>

                            <p>{pizzaSelectionnee.description}</p>

                            <p>
                                Prix de base : {formatPrix(pizzaSelectionnee.prixBase)}
                            </p>

                        </div>

                        <div className="pizza-options">

                            <h2>Personnalisez votre pizza</h2>

                            {/* TAILLES */}

                            <div className="option-section">

                                <h3>Choisissez une taille</h3>

                                {tailles.map((taille) => (
                                    <label
                                        key={taille.idTaille}
                                        className="option-choice"
                                    >
                                        <input
                                            type="radio"
                                            name="taille"
                                            checked={
                                                Number(tailleSelectionnee) ===
                                                Number(taille.idTaille)
                                            }
                                            onChange={() =>
                                                setTailleSelectionnee(taille.idTaille)
                                            }
                                        />

                                        <span>{taille.nom}</span>

                                        <span>
                                            + {formatPrix(taille.supplement)}
                                        </span>
                                    </label>
                                ))}

                            </div>

                            {/* PÂTES */}

                            <div className="option-section">

                                <h3>Choisissez une pâte</h3>

                                {pates.map((pate) => (
                                    <label
                                        key={pate.idPate}
                                        className="option-choice"
                                    >
                                        <input
                                            type="radio"
                                            name="pate"
                                            checked={
                                                Number(pateSelectionnee) ===
                                                Number(pate.idPate)
                                            }
                                            onChange={() =>
                                                setPateSelectionnee(pate.idPate)
                                            }
                                        />

                                        <span>{pate.nom}</span>

                                        <span>
                                            + {formatPrix(pate.supplement)}
                                        </span>
                                    </label>
                                ))}

                            </div>

                            {/* GARNITURES */}

                            <div className="option-section">

                                <h3>Choisissez vos garnitures</h3>

                                {garnitures.map((garniture) => {
                                    const id = Number(garniture.idGarniture);

                                    const estDeBase = (
                                        pizzaSelectionnee.garnitureIds || []
                                    ).map(Number).includes(id);

                                    return (
                                        <label
                                            key={garniture.idGarniture}
                                            className="option-choice"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={garnituresSelectionnees.includes(id)}
                                                onChange={() =>
                                                    changerGarniture(id)
                                                }
                                            />

                                            <span>{garniture.nom}</span>

                                            <span>
                                                {estDeBase
                                                    ? "Incluse"
                                                    : `+ ${formatPrix(garniture.prix)}`
                                                }
                                            </span>
                                        </label>
                                    );
                                })}

                            </div>

                        </div>

                        {/* RÉSUMÉ DE LA COMMANDE */}

                        <aside className="pizza-summary">

                            <div className="commentaire-section">

                                <h2>Ajouter un commentaire</h2>

                                <p>
                                    Vous avez une demande particulière ?
                                    Indiquez-la ici.
                                </p>

                                <textarea
                                    value={commentaire}
                                    onChange={(e) =>
                                        setCommentaire(e.target.value)
                                    }
                                    placeholder="Ex : pâte bien cuite, peu d'olives, sans piments..."
                                    rows={5}
                                    maxLength={500}
                                />

                                <small>
                                    {commentaire.length}/500 caractères
                                </small>

                            </div>

                            <h2>Votre commande</h2>

                            <p>{pizzaSelectionnee.nom}</p>

                            <p>
                                Taille :{" "}
                                {tailles.find(
                                    (taille) =>
                                        Number(taille.idTaille) ===
                                        Number(tailleSelectionnee)
                                )?.nom || "Non choisie"}
                            </p>

                            <p>
                                Pâte :{" "}
                                {pates.find(
                                    (pate) =>
                                        Number(pate.idPate) ===
                                        Number(pateSelectionnee)
                                )?.nom || "Non choisie"}
                            </p>

                            <h3>Garnitures sélectionnées</h3>

                            {garnitures
                                .filter((garniture) =>
                                    garnituresSelectionnees.includes(
                                        Number(garniture.idGarniture)
                                    )
                                )
                                .map((garniture) => (
                                    <p key={garniture.idGarniture}>
                                        {garniture.nom}
                                    </p>
                                ))}

                            <div className="pizza-total">

                                <span>Total</span>

                                <strong>
                                    {formatPrix(calculerPrixTotal())}
                                </strong>

                            </div>

                            <button
                                type="button"
                                className="add-cart-btn"
                                onClick={ajouterAuPanier}
                            >
                                Ajouter au panier
                            </button>

                        </aside>

                    </div>

                </section>

            )}

            {/* FENÊTRE DE CONFIRMATION */}

            {typeModal && (
                <div
                    className="confirmation-overlay"
                    onClick={() => setTypeModal(null)}
                >
                    <div
                        className="confirmation-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="confirmation-close"
                            onClick={() => setTypeModal(null)}
                            aria-label="Fermer"
                        >
                            <X size={20} />
                        </button>

                        {typeModal === "erreur" ? (
                            <>
                                <div className="confirmation-icon warning">
                                    <AlertCircle size={35} />
                                </div>

                                <h2>Attention !</h2>

                                <p>
                                    Vous avez oublié de choisir une taille
                                    ou une pâte pour votre pizza.
                                    Veuillez compléter votre personnalisation.
                                </p>

                                <button
                                    type="button"
                                    className="confirmation-return-btn"
                                    onClick={() => setTypeModal(null)}
                                >
                                    Retour à la personnalisation
                                </button>
                            </>
                        ) : (
                            <>
                                <div className="confirmation-icon success">
                                    <ShoppingCart size={35} />
                                </div>

                                <h2>Confirmer votre choix</h2>

                                <p>
                                    Votre pizza personnalisée est prête.
                                    Souhaitez-vous continuer vers votre panier ?
                                </p>

                                <div className="confirmation-actions">

                                    <button
                                        type="button"
                                        className="confirmation-cancel-btn"
                                        onClick={() => setTypeModal(null)}
                                    >
                                        Annuler
                                    </button>

                                    <button
                                        type="button"
                                        className="confirmation-validate-btn"
                                        onClick={confirmerChoix}
                                    >
                                        Passer au panier
                                    </button>

                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            <Footer />

        </div>
    );
}

export default PersonnaliserPizza;
