import { BrowserRouter, Routes, Route } from "react-router-dom";
import AjouterPizza from "./pages/admin/AjouterPizza";
import ModifierPizza from "./pages/admin/ModifierPizza";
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
      </Routes>
    </BrowserRouter>
  );
}

export default App;