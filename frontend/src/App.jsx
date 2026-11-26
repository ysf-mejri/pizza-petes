import { BrowserRouter, Routes, Route } from "react-router-dom";
import AjouterPizza from "./pages/admin/AjouterPizza";
import ModifierPizza from "./pages/admin/ModifierPizza";
import AnnulerCommande from "./pages/admin/AnnulerCommande";
function Accueil() {
  return (
    <div className="container">
      <h1>Pizza Pete's</h1>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/admin/pizzas/ajouter" element={<AjouterPizza />} />
        <Route path="/admin/pizzas/modifier/:id" element={<ModifierPizza />} />
        <Route path="/admin/commandes/annulation" element={<AnnulerCommande />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;