
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deconnecter } from '../utils/deconnexion';
import ConfirmLogout from './ConfirmLogout';
import Toast from './Toast';

import './GestionCommandes.css';
import './GestionPizzas.css';

const API_URL = "http://localhost:8080/api/admin/commandes";

const statuts = [
    { value: '', label: 'Tous les statuts' },
    { value: 'EN_ATTENTE', label: 'En attente' },
    { value: 'EN_PREPARATION', label: 'En préparation' },
    { value: 'PRETE', label: 'Prête' },
    { value: 'LIVREE', label: 'Livrée' },
    { value: 'ANNULEE', label: 'Annulée' }
];

function GestionCommandes() {
    const navigate = useNavigate();

    const [commandes, setCommandes] = useState([]);
    const [search, setSearch] = useState('');
    const [statut, setStatut] = useState('');

    const [selectedOrder, setSelectedOrder] = useState(null);
    const [nouveauStatut, setNouveauStatut] = useState('');

    const [loading, setLoading] = useState(true);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [cancellingOrder, setCancellingOrder] = useState(false);
    const [showCancelConfirmation, setShowCancelConfirmation] = useState(false);

    const [error, setError] = useState('');
    const [detailsError, setDetailsError] = useState('');

    const [refreshKey, setRefreshKey] = useState(0);

    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    // Toast partagé
    const [toastMessage, setToastMessage] = useState('');
    const [toastId, setToastId] = useState(0);

    const afficherToast = (message, title = 'Gestion des commandes') => {
        setToastMessage(message);
        setToastId(previous => previous + 1);
    };

    // Déconnexion
    const handleLogout = () => {
        setShowLogoutConfirm(true);
    };

    const confirmLogout = () => {
        setShowLogoutConfirm(false);
        deconnecter();
        navigate('/login');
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

    // Récupération du token
    const getAuthHeaders = () => {
        const token = localStorage.getItem('token');

        if (!token) {
            throw new Error('Session expirée. Veuillez vous reconnecter.');
        }

        return {
            Authorization: `Bearer ${token}`
        };
    };

    // Vérifier si la commande peut être annulée
    const commandeAnnulable = (status) => {
        return status === 'EN_ATTENTE' || status === 'EN_PREPARATION';
    };

    // Charger les commandes
    useEffect(() => {
        const controller = new AbortController();

        const chargerCommandes = async () => {
            try {
                setLoading(true);
                setError('');

                const params = new URLSearchParams();

                if (search.trim()) {
                    params.append('search', search.trim());
                }

                if (statut) {
                    params.append('statut', statut);
                }

                const query = params.toString();
                const url = query ? `${API_URL}?${query}` : API_URL;

                const response = await fetch(url, {
                    method: 'GET',
                    headers: getAuthHeaders(),
                    signal: controller.signal
                });

                if (response.status === 401) {
                    throw new Error('SESSION_EXPIRED');
                }

                if (response.status === 403) {
                    throw new Error('Accès refusé. Réservé aux administrateurs.');
                }

                if (!response.ok) {
                    throw new Error('Impossible de récupérer les commandes.');
                }

                const data = await response.json();
                setCommandes(data);

            } catch (err) {
                if (err.name !== 'AbortError') {
                    if (
                        err.message === 'SESSION_EXPIRED' ||
                        err.message.includes('Session expirée')
                    ) {
                        gererSessionExpiree();
                    } else {
                        setError(err.message || 'Erreur de connexion au Backend.');
                    }
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        chargerCommandes();

        return () => controller.abort();
    }, [search, statut, refreshKey]);

    // Ouvrir les détails
    const afficherDetails = async (id) => {
        try {
            setDetailsLoading(true);
            setDetailsError('');
            setSelectedOrder(null);
            setShowCancelConfirmation(false);

            const response = await fetch(`${API_URL}/${id}`, {
                method: 'GET',
                headers: getAuthHeaders()
            });

            if (response.status === 401) {
                throw new Error('SESSION_EXPIRED');
            }

            if (response.status === 403) {
                throw new Error('Accès refusé. Réservé aux administrateurs.');
            }

            if (response.status === 404) {
                throw new Error('Commande introuvable.');
            }

            if (!response.ok) {
                throw new Error('Impossible de récupérer les détails.');
            }

            const data = await response.json();

            setSelectedOrder(data);
            setNouveauStatut(data.statut);

        } catch (err) {
            if (
                err.message === 'SESSION_EXPIRED' ||
                err.message.includes('Session expirée')
            ) {
                gererSessionExpiree();
            } else {
                setDetailsError(err.message || 'Erreur de connexion au Backend.');
            }
        } finally {
            setDetailsLoading(false);
        }
    };

    // Modifier le statut
    const modifierStatut = async () => {
        if (!selectedOrder) return;

        if (!nouveauStatut) {
            setDetailsError('Veuillez sélectionner un statut.');
            return;
        }

        if (nouveauStatut === 'ANNULEE') {
            setDetailsError(
                'Utilisez le bouton d’annulation pour annuler une commande.'
            );
            return;
        }

        if (nouveauStatut === selectedOrder.statut) {
            afficherToast('Le statut sélectionné est déjà celui de la commande.');
            return;
        }

        try {
            setUpdatingStatus(true);
            setDetailsError('');

            const response = await fetch(
                `${API_URL}/${selectedOrder.idCommande}/statut`,
                {
                    method: 'PUT',
                    headers: {
                        ...getAuthHeaders(),
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        statut: nouveauStatut
                    })
                }
            );

            if (response.status === 401) {
                throw new Error('SESSION_EXPIRED');
            }

            if (response.status === 403) {
                throw new Error('Accès refusé. Réservé aux administrateurs.');
            }

            if (response.status === 404) {
                throw new Error('Commande introuvable.');
            }

            if (response.status === 400) {
                throw new Error('Le statut envoyé est invalide.');
            }

            if (!response.ok) {
                throw new Error('Erreur lors de la modification du statut.');
            }

            setSelectedOrder(previous => ({
                ...previous,
                statut: nouveauStatut
            }));

            setRefreshKey(previous => previous + 1);

            afficherToast(
                'Le statut de la commande a été modifié avec succès.'
            );

        } catch (err) {
            if (
                err.message === 'SESSION_EXPIRED' ||
                err.message.includes('Session expirée')
            ) {
                gererSessionExpiree();
            } else {
                setDetailsError(err.message || 'Erreur de connexion au Backend.');
            }
        } finally {
            setUpdatingStatus(false);
        }
    };

    // Annuler une commande
    const annulerCommande = async () => {
        if (!selectedOrder || !commandeAnnulable(selectedOrder.statut)) {
            setShowCancelConfirmation(false);
            return;
        }

        try {
            setCancellingOrder(true);
            setDetailsError('');

            const response = await fetch(
                `${API_URL}/${selectedOrder.idCommande}/annuler`,
                {
                    method: 'PUT',
                    headers: getAuthHeaders()
                }
            );

            if (response.status === 401) {
                throw new Error('SESSION_EXPIRED');
            }

            if (response.status === 403) {
                throw new Error('Accès refusé. Réservé aux administrateurs.');
            }

            if (response.status === 404) {
                throw new Error('Commande introuvable.');
            }

            if (response.status === 400) {
                throw new Error('Cette commande ne peut pas être annulée.');
            }

            if (!response.ok) {
                throw new Error('Erreur lors de l’annulation de la commande.');
            }

            setSelectedOrder(previous => ({
                ...previous,
                statut: 'ANNULEE'
            }));

            setNouveauStatut('ANNULEE');
            setShowCancelConfirmation(false);
            setRefreshKey(previous => previous + 1);

            afficherToast('La commande a été annulée avec succès.');

        } catch (err) {
            if (
                err.message === 'SESSION_EXPIRED' ||
                err.message.includes('Session expirée')
            ) {
                gererSessionExpiree();
            } else {
                setDetailsError(err.message || 'Erreur de connexion au Backend.');
                setShowCancelConfirmation(false);
            }
        } finally {
            setCancellingOrder(false);
        }
    };

    // Fermer le modal
    const fermerDetails = () => {
        if (updatingStatus || cancellingOrder) return;

        setSelectedOrder(null);
        setNouveauStatut('');
        setDetailsError('');
        setShowCancelConfirmation(false);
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
        const found = statuts.find(item => item.value === status);
        return found ? found.label : status;
    };

    // Classe CSS du statut
    const getStatusClass = (status) => {
        return status
            ? status.toLowerCase().replaceAll('_', '-')
            : '';
    };

    return (
        <div className="admin-orders-page">

            {/* Toast partagé */}
            {toastMessage && (
                <Toast
                    key={toastId}
                    message={toastMessage}
                    title="Gestion des commandes"
                />
            )}

            {/* Confirmation de déconnexion */}
            {showLogoutConfirm && (
                <ConfirmLogout
                    onConfirm={confirmLogout}
                    onCancel={() => setShowLogoutConfirm(false)}
                />
            )}

            {/* HEADER */}
            <header className="pizzas-admin-header">
                <div className="pizzas-admin-brand">
                    <img
                        src="/Logo.jpg"
                        alt="Logo Pizza Pete's"
                        className="pizzas-admin-logo"
                    />
                    <h2>Espace administratif</h2>
                </div>

                <button
                    type="button"
                    className="pizzas-admin-logout"
                    onClick={handleLogout}
                >
                    Déconnexion
                </button>
            </header>

            {/* CONTENU PRINCIPAL */}
            <main className="gestion-commandes-page">

                <button
                    type="button"
                    className="back-button"
                    onClick={() => navigate(-1)}
                >
                    ← Retour
                </button>

                <div className="admin-orders-header">
                    <div>
                        <h1>Gestion des commandes</h1>
                        <p>
                            Consultez, recherchez et gérez les commandes des clients.
                        </p>
                    </div>
                </div>

                <div className="orders-list-card">

                    <div className="orders-card-header">
                        <h2>Liste des commandes</h2>

                        <span className="orders-count">
                            {commandes.length} commande(s)
                        </span>
                    </div>

                    <div className="orders-filters">

                        <input
                            type="text"
                            placeholder="Rechercher par client ou email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <select
                            value={statut}
                            onChange={(e) => setStatut(e.target.value)}
                        >
                            {statuts.map(item => (
                                <option key={item.value} value={item.value}>
                                    {item.label}
                                </option>
                            ))}
                        </select>

                    </div>

                    {loading && (
                        <p className="orders-loading">
                            Chargement des commandes...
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
                                        <th>ID</th>
                                        <th>Client</th>
                                        <th>Email</th>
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
                                            <td colSpan="8" className="empty-orders">
                                                Aucune commande trouvée.
                                            </td>
                                        </tr>
                                    ) : (
                                        commandes.map(commande => (
                                            <tr key={commande.idCommande}>
                                                <td>#{commande.idCommande}</td>
                                                <td>{commande.client}</td>
                                                <td>{commande.email}</td>
                                                <td>{formatDate(commande.dateCommande)}</td>
                                                <td>{commande.methode}</td>

                                                <td>
                                                    <span
                                                        className={`status-badge ${getStatusClass(commande.statut)}`}
                                                    >
                                                        {getStatusLabel(commande.statut)}
                                                    </span>
                                                </td>

                                                <td>{formatPrice(commande.total)}</td>

                                                <td>
                                                    <button
                                                        type="button"
                                                        className="details-button"
                                                        onClick={() => afficherDetails(commande.idCommande)}
                                                    >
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

            {/* Modal de détails */}
            {(detailsLoading || detailsError || selectedOrder) && (
                <div
                    className="order-modal-overlay"
                    onClick={fermerDetails}
                >
                    <div
                        className="order-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="details-header">
                            <div>
                                <h2>
                                    {selectedOrder
                                        ? `Détails de la commande #${selectedOrder.idCommande}`
                                        : 'Détails de la commande'}
                                </h2>

                                {selectedOrder && (
                                    <p>{selectedOrder.client}</p>
                                )}
                            </div>

                            <button
                                type="button"
                                className="close-details-button"
                                onClick={fermerDetails}
                                disabled={updatingStatus || cancellingOrder}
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
                            <p className="orders-error">{detailsError}</p>
                        )}

                        {selectedOrder && !detailsLoading && (
                            <>
                                <div className="order-info-grid">

                                    <div className="order-info-item">
                                        <span>Email</span>
                                        <strong>{selectedOrder.email}</strong>
                                    </div>

                                    <div className="order-info-item">
                                        <span>Date de commande</span>
                                        <strong>
                                            {formatDate(selectedOrder.dateCommande)}
                                        </strong>
                                    </div>

                                    <div className="order-info-item">
                                        <span>Méthode</span>
                                        <strong>{selectedOrder.methode}</strong>
                                    </div>

                                    <div className="order-info-item">
                                        <span>Statut actuel</span>
                                        <strong className={`status-badge ${getStatusClass(selectedOrder.statut)}`}>
                                            {getStatusLabel(selectedOrder.statut)}
                                        </strong>
                                    </div>

                                    <div className="order-info-item">
                                        <span>Total</span>
                                        <strong>{formatPrice(selectedOrder.total)}</strong>
                                    </div>

                                </div>

                                <div className="change-status-section">
                                    <h3>Modifier le statut de la commande</h3>

                                    <div className="status-update-controls">
                                        <select
                                            value={nouveauStatut}
                                            onChange={(e) => {
                                                setNouveauStatut(e.target.value);
                                                setDetailsError('');
                                            }}
                                            disabled={updatingStatus || cancellingOrder}
                                        >
                                            {statuts
                                                .filter(item =>
                                                    item.value !== '' &&
                                                    item.value !== 'ANNULEE'
                                                )
                                                .map(item => (
                                                    <option
                                                        key={item.value}
                                                        value={item.value}
                                                    >
                                                        {item.label}
                                                    </option>
                                                ))}
                                        </select>

                                        <button
                                            type="button"
                                            className="details-button"
                                            onClick={modifierStatut}
                                            disabled={
                                                updatingStatus ||
                                                cancellingOrder ||
                                                nouveauStatut === selectedOrder.statut
                                            }
                                        >
                                            {updatingStatus
                                                ? 'Modification...'
                                                : 'Modifier le statut'}
                                        </button>
                                    </div>
                                </div>

                                {/* Annulation de la commande */}
                                <div className="change-status-section">
                                    <h3>Annulation de la commande</h3>

                                    {commandeAnnulable(selectedOrder.statut) ? (
                                        <>
                                            <p>
                                                Cette commande peut être annulée.
                                            </p>

                                            <button
                                                type="button"
                                                className="cancel-order-button"
                                                onClick={() => {
                                                    setDetailsError('');
                                                    setShowCancelConfirmation(true);
                                                }}
                                                disabled={updatingStatus || cancellingOrder}
                                            >
                                                Annuler la commande
                                            </button>
                                        </>
                                    ) : (
                                        <p>
                                            Cette commande ne peut pas être annulée
                                            avec son statut actuel.
                                        </p>
                                    )}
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
                                                selectedOrder.lignes.map((ligne, index) => (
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
                                                            {formatPrice(ligne.prixUnitaire)}
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="6" className="empty-orders">
                                                        Aucun article dans cette commande.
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

                        {/* Confirmation d'annulation */}
                        {showCancelConfirmation && selectedOrder && (
                            <div className="cancel-confirmation-overlay">
                                <div
                                    className="cancel-confirmation-modal"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <h3>Confirmer l'annulation</h3>

                                    <p>
                                        Voulez-vous vraiment annuler la commande
                                        #{selectedOrder.idCommande} ?
                                    </p>

                                    <p>
                                        Cette action modifiera son statut en « Annulée ».
                                    </p>

                                    <div className="cancel-confirmation-actions">
                                        <button
                                            type="button"
                                            className="close-details-button"
                                            onClick={() => setShowCancelConfirmation(false)}
                                            disabled={cancellingOrder}
                                        >
                                            Retour
                                        </button>

                                        <button
                                            type="button"
                                            className="cancel-order-button"
                                            onClick={annulerCommande}
                                            disabled={cancellingOrder}
                                        >
                                            {cancellingOrder
                                                ? 'Annulation...'
                                                : 'Confirmer l’annulation'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* FOOTER */}
            <footer className="pizzas-admin-footer">
                <p>
                    © {new Date().getFullYear()} Pizza Pete's - Tous droits réservés.
                </p>
                <p>Contact : pizzapetes@gmail.com</p>
            </footer>

        </div>
    );
}

export default GestionCommandes;
