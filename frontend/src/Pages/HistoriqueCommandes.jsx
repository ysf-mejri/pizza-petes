
import './HistoriqueCommandes.css';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { History, Eye, Package } from 'lucide-react';

import './GestionCommandes.css';
import './GestionPizzas.css';

const API_URL = 'http://localhost:8080/api/client/commandes';

function HistoriqueCommandes() {
    const navigate = useNavigate();

    const [commandes, setCommandes] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const [loading, setLoading] = useState(true);
    const [detailsLoading, setDetailsLoading] = useState(false);

    const [error, setError] = useState('');
    const [detailsError, setDetailsError] = useState('');

    // Récupération du token JWT
    const getAuthHeaders = () => {
        const token = localStorage.getItem('token');

        if (!token) {
            throw new Error('SESSION_EXPIRED');
        }

        return {
            Authorization: `Bearer ${token}`
        };
    };

    // Gestion de la session expirée
    const gererSessionExpiree = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');

        sessionStorage.setItem(
            'welcomeToast',
            'Votre session a expiré. Veuillez vous reconnecter.'
        );

        navigate('/login', { replace: true });
    };

    // Formatage de la date
    const formatDate = (date) => {
        if (!date) return '-';

        return new Date(date).toLocaleString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Formatage du prix
    const formatPrice = (price) => {
        if (price === null || price === undefined) {
            return '0.000 DT';
        }

        return `${Number(price).toFixed(3)} DT`;
    };

    // Traduction du statut
    const getStatusLabel = (status) => {
        const labels = {
            EN_ATTENTE: 'En attente',
            EN_PREPARATION: 'En préparation',
            PRETE: 'Prête',
            LIVREE: 'Livrée',
            ANNULEE: 'Annulée'
        };

        return labels[status] || status;
    };

    // Classe CSS du statut
    const getStatusClass = (status) => {
        return status
            ? status.toLowerCase().replaceAll('_', '-')
            : '';
    };

    // Charger l'historique des commandes
    useEffect(() => {
        const controller = new AbortController();

        const chargerHistorique = async () => {
            try {
                setLoading(true);
                setError('');

                const response = await fetch(
                    `${API_URL}/historique`,
                    {
                        method: 'GET',
                        headers: getAuthHeaders(),
                        signal: controller.signal
                    }
                );

                if (response.status === 401) {
                    throw new Error('SESSION_EXPIRED');
                }

                if (response.status === 403) {
                    throw new Error('Accès réservé aux clients.');
                }

                if (!response.ok) {
                    throw new Error(
                        'Impossible de récupérer votre historique.'
                    );
                }

                const data = await response.json();
                setCommandes(data);

            } catch (err) {
                if (err.name !== 'AbortError') {
                    if (err.message === 'SESSION_EXPIRED') {
                        gererSessionExpiree();
                    } else {
                        setError(
                            err.message || 'Erreur de connexion au Backend.'
                        );
                    }
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        chargerHistorique();

        return () => controller.abort();
    }, []);

    // Consulter les détails d'une commande
    const afficherDetails = async (id) => {
        try {
            setDetailsLoading(true);
            setDetailsError('');
            setSelectedOrder(null);

            const response = await fetch(`${API_URL}/${id}`, {
                method: 'GET',
                headers: getAuthHeaders()
            });

            if (response.status === 401) {
                throw new Error('SESSION_EXPIRED');
            }

            if (response.status === 403) {
                throw new Error(
                    'Vous ne pouvez pas consulter cette commande.'
                );
            }

            if (response.status === 404) {
                throw new Error('Commande introuvable.');
            }

            if (!response.ok) {
                throw new Error(
                    'Impossible de récupérer les détails de la commande.'
                );
            }

            const data = await response.json();
            setSelectedOrder(data);

        } catch (err) {
            if (err.message === 'SESSION_EXPIRED') {
                gererSessionExpiree();
            } else {
                setDetailsError(
                    err.message || 'Erreur de connexion au Backend.'
                );
            }
        } finally {
            setDetailsLoading(false);
        }
    };

    return (
        <div className="historique-page">

            {/* HEADER */}
            <header className="client-header">
                <div className="client-header-brand">
                    <img
                        src="/Logo.jpg"
                        alt="Logo Pizza Pete's"
                    />

                    <h2>Mon historique de commandes</h2>
                </div>

                <button
                    type="button"
                    className="client-logout"
                    onClick={() => navigate('/client')}
                >
                    Accueil
                </button>
            </header>

            {/* CONTENU PRINCIPAL */}
            <main className="gestion-commandes-page">

                {/* INTRODUCTION */}
                <div className="admin-orders-header">
                    <div>
                        <h1>
                            <History size={28} />
                            Mon historique de commandes
                        </h1>

                        <p>
                            Retrouvez toutes les commandes que vous avez
                            déjà effectuées.
                        </p>
                    </div>
                </div>

                {/* LISTE DES COMMANDES */}
                <div className="orders-list-card">

                    <div className="orders-card-header">
                        <h2>Mes commandes</h2>

                        <span className="orders-count">
                            {commandes.length} commande(s)
                        </span>
                    </div>

                    {loading && (
                        <p className="orders-loading">
                            Chargement de votre historique...
                        </p>
                    )}

                    {error && (
                        <p className="orders-error">{error}</p>
                    )}

                    {!loading && !error && (
                        <div className="orders-table-container">

                            <table className="orders-table">
                                <thead>
                                    <tr>
                                        <th>Commande</th>
                                        <th>Date</th>
                                        <th>Méthode</th>
                                        <th>Statut</th>
                                        <th>Total</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {commandes.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan="6"
                                                className="empty-orders"
                                            >
                                                <Package size={32} />

                                                <p>
                                                    Vous n'avez aucune commande
                                                    pour le moment.
                                                </p>
                                            </td>
                                        </tr>
                                    ) : (
                                        commandes.map(commande => (
                                            <tr key={commande.idCommande}>
                                                <td>
                                                    #{commande.idCommande}
                                                </td>

                                                <td>
                                                    {formatDate(
                                                        commande.dateCommande
                                                    )}
                                                </td>

                                                <td>
                                                    {commande.methode}
                                                </td>

                                                <td>
                                                    <span
                                                        className={`status-badge ${getStatusClass(commande.statut)}`}
                                                    >
                                                        {getStatusLabel(
                                                            commande.statut
                                                        )}
                                                    </span>
                                                </td>

                                                <td>
                                                    {formatPrice(commande.total)}
                                                </td>

                                                <td>
                                                    <button
                                                        type="button"
                                                        className="details-button"
                                                        onClick={() =>
                                                            afficherDetails(
                                                                commande.idCommande
                                                            )
                                                        }
                                                    >
                                                        <Eye size={16} />
                                                        Détails
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>

                        </div>
                    )}
                </div>

            </main>

            {/* MODAL DES DÉTAILS */}
            {(detailsLoading || detailsError || selectedOrder) && (
                <div
                    className="order-modal-overlay"
                    onClick={() => {
                        if (!detailsLoading) {
                            setSelectedOrder(null);
                            setDetailsError('');
                        }
                    }}
                >
                    <div
                        className="order-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="details-header">
                            <h2>
                                {selectedOrder
                                    ? `Commande #${selectedOrder.idCommande}`
                                    : 'Détails de la commande'}
                            </h2>

                            <button
                                type="button"
                                className="close-details-button"
                                onClick={() => {
                                    setSelectedOrder(null);
                                    setDetailsError('');
                                }}
                            >
                                Fermer
                            </button>
                        </div>

                        {detailsLoading && (
                            <p className="orders-loading">
                                Chargement des détails...
                            </p>
                        )}

                        {detailsError && (
                            <p className="orders-error">
                                {detailsError}
                            </p>
                        )}

                        {selectedOrder && !detailsLoading && (
                            <>
                                <div className="order-info-grid">

                                    <div className="order-info-item">
                                        <span>Date</span>
                                        <strong>
                                            {formatDate(
                                                selectedOrder.dateCommande
                                            )}
                                        </strong>
                                    </div>

                                    <div className="order-info-item">
                                        <span>Méthode</span>
                                        <strong>
                                            {selectedOrder.methode}
                                        </strong>
                                    </div>

                                    <div className="order-info-item">
                                        <span>Statut</span>
                                        <strong
                                            className={`status-badge ${getStatusClass(selectedOrder.statut)}`}
                                        >
                                            {getStatusLabel(
                                                selectedOrder.statut
                                            )}
                                        </strong>
                                    </div>

                                    <div className="order-info-item">
                                        <span>Total</span>
                                        <strong>
                                            {formatPrice(selectedOrder.total)}
                                        </strong>
                                    </div>

                                </div>

                                <h3>Articles commandés</h3>

                                <div className="orders-table-container">
                                    <table className="orders-table">
                                        <thead>
                                            <tr>
                                                <th>Pizza</th>
                                                <th>Taille</th>
                                                <th>Pâte</th>
                                                <th>Garnitures</th>
                                                <th>Quantité</th>
                                                <th>Prix unitaire</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {selectedOrder.lignes?.length > 0 ? (
                                                selectedOrder.lignes.map(
                                                    (ligne, index) => (
                                                        <tr key={index}>
                                                            <td>{ligne.pizza}</td>
                                                            <td>{ligne.taille}</td>
                                                            <td>{ligne.pate}</td>
                                                            <td>
                                                                {ligne.garnitures?.length > 0
                                                                    ? ligne.garnitures.join(', ')
                                                                    : 'Aucune'}
                                                            </td>
                                                            <td>{ligne.quantite}</td>
                                                            <td>
                                                                {formatPrice(
                                                                    ligne.prixUnitaire
                                                                )}
                                                            </td>
                                                        </tr>
                                                    )
                                                )
                                            ) : (
                                                <tr>
                                                    <td
                                                        colSpan="6"
                                                        className="empty-orders"
                                                    >
                                                        Aucun article dans cette
                                                        commande.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="order-total">
                                    <span>Total de la commande :</span>
                                    <strong>
                                        {formatPrice(selectedOrder.total)}
                                    </strong>
                                </div>
                            </>
                        )}

                    </div>
                </div>
            )}

            {/* FOOTER */}
            <footer className="client-footer">
                <p>Pizza Pete's — Votre pizza, votre plaisir !</p>
                <p>© 2026 Pizza Pete's - Tous droits réservés.</p>
                <p>Contact : pizzapetes@gmail.com</p>
            </footer>

        </div>
    );
}

export default HistoriqueCommandes;
