import { ChartPie, Plus, Search, User, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ActivityIndicator from "../../components/ui/ActivityIndicator";
import Avatar from "../../components/ui/Avatar";
import '../../styles/shared/components/ProfileCardModal.scss';

const ID_URL = process.env.REACT_APP_ACCOUNT_URL;
const AUTH_URL = process.env.REACT_APP_AUTH_URL;
const POLICIES_URL = process.env.REACT_APP_POLICIES_URL;
const SUPPORT_HELP = process.env.REACT_APP_SUPPORT_URL;
const CDN_URL = process.env.REACT_APP_CDN_URL;

export default function ProfileCardModal({ currentUser, isOpen, onClose, anchorRef }) {
    const [loading, setLoading] = useState(false);
    const modalRef = useRef(null);
    const navigate = useNavigate();

    const username = `${currentUser?.firstName} ${currentUser?.lastName}`;
    const userPrimaryEmail = currentUser?.emails
        ?.find(email => email.types?.includes('PRIMARY'))
        ?.email;


    useEffect(() => {
        if (!isOpen || !anchorRef?.current) return;

        setLoading(!currentUser);

        const timer = setTimeout(() => {
            setLoading(false);
        }, 400);

        return () => clearTimeout(timer);
    }, [isOpen, currentUser, anchorRef]);

    // Gestion du clic en dehors du modal
    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (modalRef.current && !modalRef.current.contains(e.target)) {
                onClose();
            }
        };

        setLoading(true);

        if (isOpen) {
            document.addEventListener('mousedown', handleOutsideClick);
            setTimeout(() => {
                setLoading(false);
            }, 500);
        }

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
        };
    }, [isOpen, onClose]);

    // Empêcher le scroll du body quand le modal est ouvert
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }
        return () => {
            document.body.style.overflow = 'auto';
        };
    }, [isOpen]);

    const quickActions = [
        {
            icon: Plus,
            label: 'Créer une annonce',
            action: () => {
                onClose();
                navigate('/ads/create-new');
            },
            color: 'primary'
        },
        {
            icon: Search,
            label: 'Recherche avancée',
            action: () => {
                onClose();
                navigate('/search/advanced');
            },
            color: 'secondary'
        },
        {
            icon: ChartPie,
            label: 'Statistiques',
            action: () => {
                onClose();
                navigate('/dashboard/analytics');
            },
            color: 'success'
        }
    ];

    if (!isOpen) return null;

    return (
        <div
            className="profile-modal-overlay"
            onClick={onClose}
            role="dialog"
        >
            <div
                className="profile-modal-content"
                ref={modalRef}
                 onClick={(e) => e.stopPropagation()}
            >
                {/* Header avec bouton de fermeture */}
                <div className="modal-header">
                    <div className="header-left">
                        <a href={ID_URL} className="top-header">
                            <img src={`${CDN_URL}/icons/logo-letter-bg.png`} alt="main-logo" className="main-logo" />
                        </a>
                    </div>
                    <button className="close-button" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <div className="modal-body">
                    {loading ? (
                        <div className="loader">
                            <ActivityIndicator
                                type='digital'
                                size={24}
                            />
                            <p>Chargement du profil...</p>
                        </div>
                    ) : currentUser ? (
                        <>
                            {/* Section profil utilisateur */}
                            <div className="user-profile-section">
                                <div className="profile-main">

                                    <Avatar
                                        size="xl"
                                        username={username}
                                        source={currentUser?.avatar || null}
                                        status={currentUser?.isOnline ? 'online' : 'offline'}
                                    />

                                    <div className="profile-info">
                                        <h3 className="username">{username}</h3>
                                        <p className="email">{userPrimaryEmail}</p>
                                        <div className="profile-meta">
                                            <span className="meta-item">
                                                <User size={14} />
                                                Membre depuis {new Date(currentUser?.createdAt).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Actions rapides */}
                            <div className="quick-actions">
                                {quickActions.map(({ icon: Icon, label, action, color }) => (
                                    <button
                                        key={label}
                                        className={`quick-action ${color}`}
                                        onClick={action}
                                    >
                                        <Icon size={18} />
                                        <span>{label}</span>
                                    </button>
                                ))}
                            </div>

                            {/* Footer */}
                            <div className="modal-footer">
                                <div className="footer-links">
                                    <a href={`${POLICIES_URL}/privacy`}>Confidentialité</a>
                                    <span className="separator">•</span>
                                    <a href={`${POLICIES_URL}/terms`}>Conditions</a>
                                    <span className="separator">•</span>
                                    <a href={`${SUPPORT_HELP}`}>Aide</a>
                                </div>
                                <div className="app-version">
                                    v{process.env.REACT_APP_VERSION || '1.0.0'} • AdsCity © {new Date().getFullYear()}
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="empty-state">
                                <div className="empty-icon">
                                    <User size={36} />
                                </div>

                                <h3>Accédez à votre compte AdsCity</h3>

                                <p>
                                    Connectez-vous pour gérer vos annonces, suivre vos commandes
                                    et accéder à toutes les fonctionnalités.
                                </p>

                                <div className="empty-actions">
                                    <a
                                        href={`${AUTH_URL}/signin`}
                                        className="primary-btn"
                                    >
                                        Se connecter
                                    </a>

                                    <a
                                        href={`${AUTH_URL}/create-user`}
                                        className="secondary-btn"
                                    >
                                        Créer un compte
                                    </a>
                                </div>

                                <span className="empty-hint">
                                    Un seul compte pour tous les services AdsCity
                                </span>
                            </div>
                        </>
                    )}
                </div>

            </div>
        </div>
    );
};
