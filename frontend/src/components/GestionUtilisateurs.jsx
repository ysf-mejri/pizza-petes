
import { useState } from 'react';
import '../styles/GestionUtilisateurs.css';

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
        user.id === id
          ? { ...user, actif: !user.actif }
          : user
      )
    );
  };

  return (
    <section className="users-page">
      <div className="users-heading">
        <div>
          <h2>Gestion des utilisateurs</h2>
          <p>Consultez et gérez les comptes des utilisateurs.</p>
        </div>

        <span className="users-count">
          {users.length} utilisateur(s)
        </span>
      </div>

      <div className="card users-card">
        <div className="users-table-wrapper">
          <table className="table users-table">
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
                    <span
                      className={
                        user.actif
                          ? 'user-status status-active'
                          : 'user-status status-inactive'
                      }
                    >
                      {user.actif ? 'Actif' : 'Désactivé'}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={
                        user.actif
                          ? 'btn user-action-btn deactivate-btn'
                          : 'btn user-action-btn activate-btn'
                      }
                      onClick={() => changerStatut(user.id)}
                    >
                      {user.actif ? 'Désactiver' : 'Activer'}
                    </button>
                  </td>
                </tr>
              ))}

              {users.length === 0 && (
                <tr>
                  <td colSpan="5" className="users-empty">
                    Aucun utilisateur disponible.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default GestionUtilisateurs;
