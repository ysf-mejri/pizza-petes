
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    tailleAPI,
    pateAPI,
    garnitureAPI
} from "../services/api";
import "./PersonnaliserPizza.css";

function PersonnaliserPizza() {
    const navigate = useNavigate();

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

                setPizzas(
                    pizzasData.filter((pizza) => pizza.disponible)
                );

                setTailles(taillesData || []);
                setPates(patesData || []);

                setGarnitures(
                    (garnituresData || []).filter(
                        (garniture) => garniture.disponible
                    )
                );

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
    }, []);

    // ======================================
    // SÉLECTION D'UNE PIZZA
    // ======================================

    const selectionnerPizza = (pizza) => {
        console.log("Pizza sélectionnée :", pizza.nom);
        console.log("Garnitures de base :", pizza.garnitureIds);

        setPizzaSelectionnee(pizza);
        setTailleSelectionnee(null);
        setPateSelectionnee(null);
        setCommentaire("");

        // Cocher automatiquement les garnitures de base
        const garnituresDeBase = (pizza.garnitureIds || []).map(Number);

        setGarnituresSelectionnees(garnituresDeBase);
    };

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

        // Les garnitures de base sont incluses dans le prix.
        // Les retirer ne diminue donc pas le prix.
        // Seules les nouvelles garnitures ajoutées sont payantes.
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
    // PRÉPARATION POUR LE PANIER
    // ======================================

    const ajouterAuPanier = () => {
        if (!tailleSelectionnee || !pateSelectionnee) {
            alert("Veuillez choisir une taille et une pâte.");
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

        alert(
            "Votre pizza personnalisée est prête à être ajoutée au panier."
        );
    };

    // ======================================
    // PRÉPARATION POUR LES FAVORIS
    // ======================================

    const ajouterAuxFavoris = () => {
        if (!tailleSelectionnee || !pateSelectionnee) {
            alert("Veuillez choisir une taille et une pâte.");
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
            "Pizza préparée pour les favoris :",
            personnalisation
        );

        alert(
            "Votre pizza personnalisée est prête à être ajoutée aux favoris."
        );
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

            {/* HEADER */}

            <header className="client-header">
                <div className="client-header-brand">
                    <img
                        src="/Logo.jpg"
                        alt="Logo Pizza Pete's"
                    />

                    <h2>Personnaliser ma pizza</h2>
                </div>

                <button
                    className="client-logout"
                    onClick={() => navigate("/client")}
                >
                    Accueil
                </button>
            </header>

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
                                            src={
                                                pizza.imageUrl.startsWith("http")
                                                    ? pizza.imageUrl
                                                    : `http://localhost:8080${pizza.imageUrl.startsWith("/") ? "" : "/"}${pizza.imageUrl}`
                                            }
                                            alt={pizza.nom}
                                        />
                                    )}

                                    <h3>{pizza.nom}</h3>

                                    <p>{pizza.description}</p>

                                    <p className="pizza-choice-price">
                                        À partir de {formatPrix(pizza.prixBase)}
                                    </p>

                                    <button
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
                        className="changer-pizza-btn"
                        onClick={() => {
                            setPizzaSelectionnee(null);
                            setGarnituresSelectionnees([]);
                            setCommentaire("");
                        }}
                    >
                        ← Changer de pizza
                    </button>

                    <div className="personnalisation-columns">

                        {/* INFORMATIONS DE LA PIZZA */}

                        <div className="pizza-details">

                            {pizzaSelectionnee.imageUrl && (
                                <img
                                    src={
                                        pizzaSelectionnee.imageUrl.startsWith("http")
                                            ? pizzaSelectionnee.imageUrl
                                            : `http://localhost:8080${pizzaSelectionnee.imageUrl.startsWith("/") ? "" : "/"}${pizzaSelectionnee.imageUrl}`
                                    }
                                    alt={pizzaSelectionnee.nom}
                                />
                            )}

                            <h2>{pizzaSelectionnee.nom}</h2>

                            <p>{pizzaSelectionnee.description}</p>

                            <p>
                                Prix de base : {formatPrix(pizzaSelectionnee.prixBase)}
                            </p>

                        </div>

                        {/* CHOIX DES OPTIONS */}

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

                                {garnitures.map((garniture) => (
                                    <label
                                        key={garniture.idGarniture}
                                        className="option-choice"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={garnituresSelectionnees.includes(
                                                Number(garniture.idGarniture)
                                            )}
                                            onChange={() =>
                                                changerGarniture(garniture.idGarniture)
                                            }
                                        />

                                        <span>{garniture.nom}</span>

                                        <span>
                                            {(
                                                pizzaSelectionnee.garnitureIds || []
                                            ).map(Number).includes(
                                                Number(garniture.idGarniture)
                                            )
                                                ? "Incluse"
                                                : `+ ${formatPrix(garniture.prix)}`
                                            }
                                        </span>
                                    </label>
                                ))}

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
                                    placeholder="Ex : pâte bien cuite, pâte fine ou épaisse, double garniture, supplément fromage, peu d'olives, sans piments, pizza épicée, coupée en parts..."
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
                                className="add-cart-btn"
                                onClick={ajouterAuPanier}
                            >
                                Ajouter au panier
                            </button>

                            <button
                                className="add-favorite-btn"
                                onClick={ajouterAuxFavoris}
                            >
                                Ajouter aux favoris
                            </button>

                        </aside>

                    </div>

                </section>

            )}

            {/* FOOTER */}

            <footer className="client-footer">
                <p>Pizza Pete's — Votre pizza, votre plaisir !</p>
                <p>© 2026 Pizza Pete's - Tous droits réservés.</p>
                <p>Contact : pizzapetes@gmail.com</p>
            </footer>

        </div>
    );
}

export default PersonnaliserPizza;
