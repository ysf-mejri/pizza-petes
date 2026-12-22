
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingCart, ArrowLeft } from "lucide-react";
import { panierAPI } from "../services/api";
import "./Panier.css";
import PanierBoutons from "./PanierBoutons";

function Panier() {
  const navigate = useNavigate();

  const [articles, setArticles] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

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

  const total = articles.reduce(
    (somme, article) => somme + Number(article.sousTotal || 0),
    0
  );

  if (chargement) {
    return <div className="panier-container">Chargement du panier...</div>;
  }

  return (
    <div className="panier-container">
      <button className="panier-retour" onClick={() => navigate("/client")}>
        <ArrowLeft size={18} /> Retour
      </button>

      <h1>
        <ShoppingCart /> Mon panier
      </h1>

      {erreur && <p className="panier-erreur">{erreur}</p>}

      {!erreur && articles.length === 0 ? (
        <div className="panier-vide">
          <ShoppingCart size={55} />
          <h2>Votre panier est vide</h2>
          <p>Découvrez nos pizzas et composez votre pizza idéale !</p>
          <button onClick={() => navigate("/catalogue")}>
            Découvrir le catalogue
          </button>
        </div>
      ) : (
        !erreur && (
          <>
            <div className="panier-liste">
              {articles.map((article) => (
                <div className="panier-article" key={article.idArticle}>
                  <div>
                    <h2>{article.nomPizza}</h2>
                    <p>Taille : {article.nomTaille}</p>
                    <p>Pâte : {article.nomPate}</p>
                    <p>
                      Garnitures :{" "}
                      {article.garnitures?.length
                        ? article.garnitures.join(", ")
                        : "Aucune"}
                    </p>
                    <p>Quantité : {article.quantite}</p>
                    <p>
                      Prix unitaire : {Number(article.prixUnitaire).toFixed(2)}{" "}
                      TND
                    </p>
                  </div>

                  <strong>{Number(article.sousTotal).toFixed(2)} TND</strong>
                  <PanierBoutons article={article} onChange={chargerPanier} />
                </div>
              ))}
            </div>

            <div className="panier-total">
              <h2>Total : {total.toFixed(2)} TND</h2>
              <button onClick={() => navigate("/catalogue")}>
                Continuer mes achats
              </button>
              <button onClick={() => navigate("/validation-commande")}>
                Passer à la commande
              </button>
            </div>
          </>
        )
      )}
    </div>
  );
}

export default Panier;
