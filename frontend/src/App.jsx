
import { useState } from 'react';
import AdminUsers from './Pages/AdminUsers';
import AdminOrders from './Pages/AdminOrders';
import './App.css';

function App() {
    const [activePage, setActivePage] = useState('users');

    const role = localStorage.getItem('role');

    if (role !== 'ADMIN') {
        return (
            <div className="app-container">
                <div style={{
                    textAlign: 'center',
                    padding: '100px 20px'
                }}>
                    <h1>Accès refusé</h1>
                    <p>Cette page est réservée aux administrateurs.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="app-container">
            <nav className="app-navigation">
                <div className="nav-logo">
                    PIZZA <span>PETE'S</span>
                </div>

                <div className="nav-links">
                    <button
                        className={`nav-button ${activePage === 'users' ? 'active' : ''}`}
                        onClick={() => setActivePage('users')}
                    >
                        Gestion des utilisateurs
                    </button>

                    <button
                        className={`nav-button ${activePage === 'orders' ? 'active' : ''}`}
                        onClick={() => setActivePage('orders')}
                    >
                        Gestion des commandes
                    </button>
                </div>
            </nav>

            <main>
                {activePage === 'users' && <AdminUsers />}
                {activePage === 'orders' && <AdminOrders />}
            </main>
        </div>
    );
}

export default App;
