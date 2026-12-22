
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import Home from './Pages/Home';
import Login from './Pages/Login';
import Inscription from './Pages/Inscription';
import Profil from './Pages/Profil';
import Admin from './Pages/Admin';
import Client from './Pages/Client';
import GestionUtilisateurs from './Pages/GestionUtilisateurs';
import GestionCommandes from './Pages/GestionCommandes';
import GestionPizzas from './Pages/GestionPizzas';
import OptionsPersonnalisation from './Pages/OptionsPersonnalisation';
import SuiviCommande from "./Pages/SuiviCommande";
import Panier from "./Pages/Panier";
// Frontend protection
function ProtectedRoute({ children, allowedRole }) {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Page d'accueil */}
        <Route path="/" element={<Home />} />

        {/* Connexion */}
        <Route path="/login" element={<Login />} />

        {/* Inscription */}
        <Route path="/inscription" element={<Inscription />} />
        <Route path="/register" element={<Inscription />} />

        {/* Profil client - Protégé */}
        <Route
          path="/profil"
          element={
            <ProtectedRoute allowedRole="CLIENT">
              <Profil />
            </ProtectedRoute>
          }
        />

        {/* Espace administrateur - Protégé */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <Admin />
            </ProtectedRoute>
          }
        />

        {/* Gestion des clients - Protégée */}
        <Route
          path="/admin/clients"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <GestionUtilisateurs />
            </ProtectedRoute>
          }
        />

        {/* Gestion des commandes - Protégée */}
        <Route
          path="/admin/commandes"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <GestionCommandes />
            </ProtectedRoute>
          }
        />

        {/* Gestion du catalogue - Protégé */}
        <Route
          path="/admin/catalogue"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <GestionPizzas />
            </ProtectedRoute>
          }
        />

        {/* Gestion des options - Protégée */}
        <Route
          path="/admin/options"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <OptionsPersonnalisation />
            </ProtectedRoute>
          }
        />

        {/* Espace client - Protégé */}
        <Route
          path="/client"
          element={
            <ProtectedRoute allowedRole="CLIENT">
              <Client />
            </ProtectedRoute>
          }
        />
        {/* Suivi de commande - Protégé */}
        <Route
          path="/client/suivi"
          element={
            <ProtectedRoute allowedRole="CLIENT">
              <SuiviCommande />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/suivi/:id"
          element={
            <ProtectedRoute allowedRole="CLIENT">
              <SuiviCommande />
            </ProtectedRoute>
          }
        />
        <Route
          path="/panier"
          element={
            <ProtectedRoute allowedRole="CLIENT">
              <Panier />
            </ProtectedRoute>
          }
        />
        {/* Redirection si la page n'existe pas */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
