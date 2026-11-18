
import { useState } from 'react';
import '../App.css';

function GestionUtilisateurs() {
  const [users, setUsers] = useState([
    {
      id: 1,
      nom: 'Ahmed Ben Ali',
      email: 'ahmed@gmail.com',
      role: 'Client',
      actif: true,
    },
    {
      id: 2,
      nom: 'Sarra Trabelsi',
      email: 'sarra@gmail.com',
      role: 'Client',
      actif: false,
    },
    {
      id: 3,
      nom: 'Mohamed Amri',
      email: 'mohamed@gmail.com',
      role: 'Administrateur',
      actif: true,
    },
  ]);

  const changerStatut = (id) => {
    setUsers((anciensUsers) =>
      anciensUsers.map((user) =>
        user.id === id ? { ...user, actif: !user.actif } : user
      )
    );
  };

  return (
    <div className="admin-container">
      <header className="admin-header">
        <h1>Pizza Pete's</h1>
        <span>Administration</span>
      </header>

      <main className="users-section">
        <h2>Gestion des utilisateurs</h2>
        <p>Consultez et gérez les comptes des utilisateurs.</p>

        <table className="users-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Email</th>
              <th>Rôle</th>
              <th>Statut</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.nom}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>
                  <span className={user.actif ? 'status active' : 'status inactive'}>
                    {user.actif ? 'Actif' : 'Désactivé'}
                  </span>
                </td>
                <td>
                  <button
                    onClick={() => changerStatut(user.id)}
                    className="action-btn"
                  >
                    {user.actif ? 'Désactiver' : 'Activer'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </main>
    </div>
  );
}

export default GestionUtilisateurs;
