
import { useState } from 'react';
import GestionUtilisateurs from './components/GestionUtilisateurs';
import OptionsPersonnalisation from './components/OptionsPersonnalisation';
import './App.css';

function App() {
  const [pageActive, setPageActive] = useState('utilisateurs');

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="app-brand">
          <h1>Pizza Pete's</h1>
          <span>Espace administration</span>
        </div>

        <nav className="app-nav">
          <button
            className={pageActive === 'utilisateurs' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setPageActive('utilisateurs')}
          >
            Gestion des utilisateurs
          </button>

          <button
            className={pageActive === 'options' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setPageActive('options')}
          >
            Personnalisation des pizzas
          </button>
        </nav>
      </header>

      <main className="app-main">
        {pageActive === 'utilisateurs' ? (
          <GestionUtilisateurs />
        ) : (
          <OptionsPersonnalisation />
        )}
      </main>
    </div>
  );
}

export default App;
