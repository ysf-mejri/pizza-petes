import { useEffect, useState } from "react";
import PizzaCard from "../components/PizzaCard";
import LogoutButton from "../components/LogoutButton";
import "./CataloguePage.css";

export default function CataloguePage() {
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("http://localhost:8080/api/admin/pizzas")
      .then((res) => {
        if (!res.ok) throw new Error("Erreur " + res.status);
        return res.json();
      })
      .then((data) => setPizzas(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Chargement...</p>;
  if (error)
    return (
      <p className="error">Impossible de charger le catalogue : {error}</p>
    );

  return (
    <div className="catalogue">
      <div className="catalogue__top">
        <h1>Catalogue des pizzas</h1>
        <LogoutButton />
      </div>
      {pizzas.length === 0 ? (
        <p>Aucune pizza pour le moment.</p>
      ) : (
        <div className="catalogue__grid">
          {pizzas.map((p) => (
            <PizzaCard key={p.idPizza} pizza={p} />
          ))}
        </div>
      )}
    </div>
  );
}
