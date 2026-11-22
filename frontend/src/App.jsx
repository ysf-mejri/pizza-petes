import { BrowserRouter, Routes, Route } from "react-router-dom";
import AjouterPizza from "./pages/admin/AjouterPizza";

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
      </Routes>
    </BrowserRouter>
  );
}

export default App;