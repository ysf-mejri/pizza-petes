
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

    const idPizzaTransmise = location.state?.idPizza;
    const pizzaSurprise = location.state?.pizzaSurprise === true;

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
    const [ajoutEnCours, setAjoutEnCours] = useState(false);

    const [typeModal, setTypeModal] = useState(null);

    // Sélection d'une pizza
    const selectionnerPizza = (pizza) => {
        setPizzaSelectionnee(pizza);
        setTailleSelectionnee(null);
        setPateSelectionnee(null);
        setCommentaire("");

        const garnituresDeBase = (pizza.garnitureIds || []).map(Number);
        setGarnituresSelectionnees(garnituresDeBase);
    };

    // Chargement des données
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

                if (idPizzaTransmise) {
                    const pizza = pizzasDisponibles.find(
                        (p) =>
                            Number(p.idPizza) === Number(idPizzaTransmise)
                    );

                    if (pizza) {
                        selectionnerPizza(pizza);
                    } else {
                        throw new Error("La pizza sélectionnée est introuvable ou indisponible.");
                    }
                }

            } catch (error) {
                console.error("Erreur de chargement :", error);
                setErreur(
                    error.message ||
                    "Impossible de charger les pizzas et les options. Vérifiez la connexion au serveur."
                );
            } finally {
                setChargement(false);
            }
        };

        chargerDonnees();
    }, [idPizzaTransmise]);

    // Sélection des garnitures
    const changerGarniture = (idGarniture) => {
        const id = Number(idGarniture);

        setGarnituresSelectionnees((anciennes) =>
            anciennes.includes(id)
                ? anciennes.filter((ancienneId) => ancienneId !== id)
                : [...anciennes, id]
        );
    };

    // Calcul du prix avant réduction
    const calculerPrixAvantReduction = () => {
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

    // Calcul du prix final avec réduction éventuelle
        // Calcul du prix final : la réduction de 50 % ne concerne
    // que le prix de base de la pizza (taille, pâte et garnitures restent au prix normal)
    const calculerPrixTotal = () => {
        const prixAvant = calculerPrixAvantReduction();

        if (!pizzaSurprise || !pizzaSelectionnee) return prixAvant;

        const prixBase = Number(pizzaSelectionnee.prixBase || 0);

        // Même arrondi que le backend (2 décimales)
        const remise = prixBase - Math.round(prixBase * 0.5 * 100) / 100;

        return prixAvant - remise;
    };

    // Formatage du prix
    const formatPrix = (prix) => {
        return `${Number(prix).toFixed(2)} DT`;
    };

    // Préparation de l'ajout au panier
    const ajouterAuPanier = () => {
        if (!tailleSelectionnee || !pateSelectionnee) {
            setTypeModal("erreur");
            return;
        }

        setTypeModal("confirmation");
    };

    // Ajout réel au panier
    const confirmerChoix = async () => {
        if (ajoutEnCours) return;

        try {
            setAjoutEnCours(true);

            const keys = ["token", "jwt", "accessToken"];
            let token = null;

            for (const key of keys) {
                token =
                    localStorage.getItem(key) ||
                    sessionStorage.getItem(key);

                if (token) break;
            }

            if (!token) {
                setTypeModal(null);
                navigate("/login");
                return;
            }

            const garnituresDeBase = (
                pizzaSelectionnee.garnitureIds || []
            ).map(Number);

            // Seules les garnitures supplémentaires sont envoyées
            const garnitureIdsSupplementaires = garnituresSelectionnees
                .filter((id) => !garnituresDeBase.includes(Number(id)))
                .map(Number);

            const requestBody = {
                idPizza: Number(pizzaSelectionnee.idPizza),
                idTaille: Number(tailleSelectionnee),
                idPate: Number(pateSelectionnee),
                garnitureIds: garnitureIdsSupplementaires,
                quantite: 1,
                commentaire: commentaire.trim(),
                pizzaSurprise: pizzaSurprise
            };

            const response = await fetch(
                "http://localhost:8080/api/panier/ajouter",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(requestBody)
                }
            );

            const responseText = await response.text();

console.log("STATUT HTTP :", response.status);
console.log("RÉPONSE BACKEND :", responseText);

let data = null;

try {
    data = responseText ? JSON.parse(responseText) : null;
} catch {
    data = null;
}

            if (!response.ok) {
                throw new Error(
                    data?.message ||
                    "Impossible d'ajouter cette pizza au panier."
                );
            }

            setTypeModal(null);

            navigate("/client/panier", {
                state: {
                    message: pizzaSurprise
                        ? "Votre pizza surprise avec 50 % de réduction a été ajoutée au panier."
                        : "Votre pizza a été ajoutée au panier."
                }
            });

        } catch (error) {
            console.error("Erreur d'ajout au panier :", error);
            setTypeModal("erreurAjout");
            setErreur(error.message);
        } finally {
            setAjoutEnCours(false);
        }
    };

    // Gestion des images
    const obtenirImage = (imageUrl) => {
        if (!imageUrl) return null;

        if (imageUrl.startsWith("http")) {
            return imageUrl;
        }

        return `http://localhost:8080${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
    };

    // Chargement
    if (chargement) {
        return (
            <div className="personnalisation-loading">
                Chargement des pizzas...
            </div>
        );
    }

    if (erreur && !pizzaSelectionnee) {
        return (
            <div className="personnalisation-error">
                {erreur}
            </div>
        );
    }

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
                            if (pizzaSurprise) {
                                navigate("/client/suggestions");
                                return;
                            }

                            setPizzaSelectionnee(null);
                            setTailleSelectionnee(null);
                            setPateSelectionnee(null);
                            setGarnituresSelectionnees([]);
                            setCommentaire("");
                        }}
                    >
                        ← {pizzaSurprise ? "Retour aux suggestions" : "Changer de pizza"}
                    </button>

                    {pizzaSurprise && (
                        <div className="surprise-discount-banner">
                            🍕 Pizza surprise : profitez de 50 % de réduction !
                        </div>
                    )}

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
                                        <span>+ {formatPrix(taille.supplement)}</span>
                                    </label>
                                ))}

                            </div>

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
                                        <span>+ {formatPrix(pate.supplement)}</span>
                                    </label>
                                ))}

                            </div>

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
                                                onChange={() => changerGarniture(id)}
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

                        <aside className="pizza-summary">

                            <div className="commentaire-section">

                                <h2>Ajouter un commentaire</h2>

                                <p>
                                    Vous avez une demande particulière ?
                                    Indiquez-la ici.
                                </p>

                                <textarea
                                    value={commentaire}
                                    onChange={(e) => setCommentaire(e.target.value)}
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
                                {pizzaSurprise && (
                                    <span className="pizza-total-old">
                                        Prix avant réduction :{" "}
                                        <s>{formatPrix(calculerPrixAvantReduction())}</s>
                                    </span>
                                )}

                                <span className="pizza-total-label">Total</span>

                                <strong>
                                    {formatPrix(calculerPrixTotal())}
                                </strong>

                                {pizzaSurprise && (
                                    <small className="pizza-total-note">
                                        Réduction de 50 % sur le prix de base de la pizza incluse
                                    </small>
                                )}
                            </div>

                            <button
                                type="button"
                                className="add-cart-btn"
                                onClick={ajouterAuPanier}
                                disabled={ajoutEnCours}
                            >
                                Ajouter au panier
                            </button>

                        </aside>

                    </div>

                </section>

            )}

            {/* Fenêtre de confirmation */}
            {typeModal && (
                <div
                    className="confirmation-overlay"
                    onClick={() => {
                        if (!ajoutEnCours) setTypeModal(null);
                    }}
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
                            disabled={ajoutEnCours}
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
                        ) : typeModal === "erreurAjout" ? (
                            <>
                                <div className="confirmation-icon warning">
                                    <AlertCircle size={35} />
                                </div>

                                <h2>Ajout impossible</h2>

                                <p>{erreur}</p>

                                <button
                                    type="button"
                                    className="confirmation-return-btn"
                                    onClick={() => setTypeModal(null)}
                                >
                                    Retour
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
                                    {pizzaSurprise
                                        ? " La réduction de 50 % sera appliquée."
                                        : ""
                                    }
                                    {" "}Souhaitez-vous l'ajouter à votre panier ?
                                </p>

                                <div className="confirmation-actions">

                                    <button
                                        type="button"
                                        className="confirmation-cancel-btn"
                                        onClick={() => setTypeModal(null)}
                                        disabled={ajoutEnCours}
                                    >
                                        Annuler
                                    </button>

                                    <button
                                        type="button"
                                        className="confirmation-validate-btn"
                                        onClick={confirmerChoix}
                                        disabled={ajoutEnCours}
                                    >
                                        {ajoutEnCours
                                            ? "Ajout en cours..."
                                            : "Confirmer"}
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
