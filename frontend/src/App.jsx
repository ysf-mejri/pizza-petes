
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
  
  import ConfirmationCommande from './Pages/ConfirmationCommande';
  
  // Protection des routes selon le rôle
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
          <Route
            path="/"
            element={<Home />}
          />
  
          {/* Connexion */}
          <Route
            path="/login"
            element={<Login />}
          />
  
          {/* Inscription */}
          <Route
            path="/inscription"
            element={<Inscription />}
          />
  
          <Route
            path="/register"
            element={<Inscription />}
          />
  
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
  
          {/* Confirmation de commande */}
          <Route
            path="/client/confirmation"
            element={
              <ProtectedRoute allowedRole="CLIENT">
                <ConfirmationCommande />
              </ProtectedRoute>
            }
          />
  
          {/* Redirection si la page n'existe pas */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
  
        </Routes>
      </BrowserRouter>
    );
  }
  
  export default App;
  