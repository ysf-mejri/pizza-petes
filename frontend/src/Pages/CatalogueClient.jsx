
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { catalogueAPI } from "../services/api";
import "./CatalogueClient.css";

function CatalogueClient() {
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const chargerPizzas = async () => {
      try {
        const data = await catalogueAPI.getAll();
        setPizzas(data || []);
      } catch (error) {
        console.error("Erreur catalogue :", error);
        setErreur("Impossible de charger les pizzas.");
      } finally {
        setLoading(false);
      }
    };

    chargerPizzas();
  }, []);

  if (loading) {
    return <p>Chargement du catalogue...</p>;
  }

  if (erreur) {
    return <p>{erreur}</p>;
  }

  return (
    <div className="catalogue-client">
      <header className="catalogue-header">
        <h1>Notre catalogue de pizzas</h1>
        <p>Découvrez nos délicieuses pizzas !</p>
      </header>

      <main className="catalogue-grid">
        {pizzas.length === 0 ? (
          <p>Aucune pizza disponible pour le moment.</p>
        ) : (
          pizzas.map((pizza) => (
            <article className="pizza-card" key={pizza.idPizza}>
              {pizza.imageUrl && (
                <img
                  src={
                    pizza.imageUrl.startsWith("http")
                      ? pizza.imageUrl
                      : `http://localhost:8080${pizza.imageUrl}`
                  }
                  alt={pizza.nom}
                  className="pizza-card-image"
                />
              )}

              <div className="pizza-card-content">
                <h2>{pizza.nom}</h2>

                <p>{pizza.description}</p>

                <strong>
                  {Number(pizza.prixBase).toFixed(2)} DT
                </strong>

                <button
                  type="button"
                  onClick={() =>
                    navigate(`/personnaliser/${pizza.idPizza}`)
                  }
                >
                  Personnaliser cette pizza
                </button>
              </div>
            </article>
          ))
        )}
      </main>

      <button
        type="button"
        onClick={() => navigate("/client")}
      >
        Retour à mon espace client
      </button>
    </div>
  );
}

export default CatalogueClient;
