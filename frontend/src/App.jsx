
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
import SuiviCommande from './Pages/SuiviCommande';
import PersonnaliserPizza from './Pages/PersonnaliserPizza';
import HistoriqueCommandes from './Pages/HistoriqueCommandes';
import Menu from './Pages/Menu';
import Suggestions from './Pages/Suggestions';
import Favoris from './Pages/Favoris';
import Panier from './Pages/Panier';
import ValidationCommande from './Pages/ValidationCommande';

// Protection des routes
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

        {/* Pages publiques */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/inscription" element={<Inscription />} />
        <Route path="/register" element={<Inscription />} />

        {/* Profil client */}
        <Route
          path="/profil"
          element={
            <ProtectedRoute allowedRole="CLIENT">
              <Profil />
            </ProtectedRoute>
          }
        />

        {/* Espace administrateur */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <Admin />
            </ProtectedRoute>
          }
        />

        {/* Gestion des clients */}
        <Route
          path="/admin/clients"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <GestionUtilisateurs />
            </ProtectedRoute>
          }
        />

        {/* Gestion des commandes */}
        <Route
          path="/admin/commandes"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <GestionCommandes />
            </ProtectedRoute>
          }
        />

        {/* Gestion du catalogue */}
        <Route
          path="/admin/catalogue"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <GestionPizzas />
            </ProtectedRoute>
          }
        />

        {/* Gestion des options */}
        <Route
          path="/admin/options"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <OptionsPersonnalisation />
            </ProtectedRoute>
          }
        />

        {/* Espace client */}
        <Route
          path="/client"
          element={
            <ProtectedRoute allowedRole="CLIENT">
              <Client />
            </ProtectedRoute>
          }
        />

        {/* Catalogue client */}
        <Route
          path="/client/menu"
          element={
            <ProtectedRoute allowedRole="CLIENT">
              <Menu />
            </ProtectedRoute>
          }
        />

        {/* Suggestions client */}
        <Route
          path="/client/suggestions"
          element={
            <ProtectedRoute allowedRole="CLIENT">
              <Suggestions />
            </ProtectedRoute>
          }
        />

        {/* Favoris client */}
        <Route
          path="/client/favoris"
          element={
            <ProtectedRoute allowedRole="CLIENT">
              <Favoris />
            </ProtectedRoute>
          }
        />

        {/* Panier client */}
        <Route
          path="/client/panier"
          element={
            <ProtectedRoute allowedRole="CLIENT">
              <Panier />
            </ProtectedRoute>
          }
        />

        {/* Validation de commande */}
        <Route
          path="/client/validation-commande"
          element={
            <ProtectedRoute allowedRole="CLIENT">
              <ValidationCommande />
            </ProtectedRoute>
          }
        />

        {/* Personnalisation US05 */}
        <Route
          path="/client/personnaliser"
          element={
            <ProtectedRoute allowedRole="CLIENT">
              <PersonnaliserPizza />
            </ProtectedRoute>
          }
        />

        {/* Historique US13 */}
        <Route
          path="/client/historique"
          element={
            <ProtectedRoute allowedRole="CLIENT">
              <HistoriqueCommandes />
            </ProtectedRoute>
          }
        />
        {/* Suivi de commande US14 */}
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

        {/* Redirection si la page n'existe pas */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
