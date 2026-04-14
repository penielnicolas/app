import { LayoutGrid } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import SearchBar from "../components/SearchBar";
import { intelligentSearch } from "../config";
import Logo from "../components/ui/Logo";
import Avatar from "../components/ui/Avatar";
import ProfileCardModal from "../shared/components/ProfileCardModal";
import '../styles/common/Header.scss';

const CDN_URL = process.env.REACT_APP_CDN_URL;

export default function Header({ currentUser, openAppsMenu, anchorRef }) {
    const [query, setQuery] = useState('');
    const [params, setParams] = useState('');
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [showSearchBar, setShowSearchBar] = useState(false);
    const location = useLocation();
    const modalRef = useRef(null);
    const headerRef = useRef(null);
    const navigate = useNavigate();

    const username = `${currentUser?.firstName} ${currentUser?.lastName}`;

    const searchResults = intelligentSearch(query);

    useEffect(() => {
        const urlParams = new URLSearchParams(location.search);
        setParams(urlParams.get('q') || '')
    }, [location]);

    const handleSearchResultClick = (app) => {
        window.open(app.url, '_blank');
        setQuery('');
    };

    // Fermer la modal en cliquant à l'extérieur
    useEffect(() => {
        function handleClickOutside(event) {
            if (modalRef.current && !modalRef.current.contains(event.target)) {
                setShowProfileModal(false);
            }
        }

        if (showProfileModal) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showProfileModal]);

    // Gérer l'affichage de la barre de recherche
    useEffect(() => {
        setShowSearchBar(location.pathname === '/search');
    }, [location.pathname]);


    const isHomePage = location.pathname === '/';
    const isSearchPage = location.pathname === '/search';

    return (
        <header
            className={`header ${isHomePage ? 'header--home' : ''} ${isSearchPage ? 'header--search' : ''}`}
            ref={headerRef}
        >
            <div className="header__content">
                {/* Top Section */}
                <div className="header__top">
                    <div className="header__brand">
                        {isSearchPage && (
                            <div className="header__logo">
                                <Logo
                                    src={`${CDN_URL}/icons/logo-letter-bg.png`}
                                    size="sm"
                                    alt="adscity-logo"
                                    onclick={() => navigate('/')}
                                />
                            </div>
                        )}
                    </div>

                    <div className="header__actions">
                        {/* Apps Button */}
                        <button
                            onClick={openAppsMenu}
                            className="header__action-btn header__action-btn--apps"
                            aria-label="Applications AdsCity"
                            title="Applications AdsCity"
                        >
                            <LayoutGrid size={24} />
                        </button>

                        {/* User Menu */}
                        <div className="header__user-container" ref={modalRef}>
                            <Avatar
                                size="sm"
                                username={username}
                                source={currentUser?.avatar}
                                isClickable={true}
                                border={false}
                                onClick={() => setShowProfileModal(!showProfileModal)}
                            />

                            {/* Profile Modal */}
                            <ProfileCardModal
                                anchorRef={anchorRef}
                                currentUser={currentUser}
                                isOpen={showProfileModal}
                                onClose={() => setShowProfileModal(false)}
                            />
                        </div>
                    </div>
                </div>

                {/* Bottom Section - Search Bar for search page */}
                {isSearchPage && (
                    <div className="header__bottom">
                        <div className="header__search-full">
                            <SearchBar
                                query={query || params}
                                setQuery={setQuery}
                                // showHistory={false}
                                currentUser={currentUser}
                                searchResults={searchResults}
                                onResultClick={handleSearchResultClick}
                            />
                        </div>
                    </div>
                )}

                {/* Compact Search Bar Toggle */}
                {showSearchBar && !isSearchPage && !isHomePage && (
                    <div className="header__search-expanded">
                        <SearchBar
                            query={query}
                            setQuery={setQuery}
                            currentUser={currentUser}
                            searchResults={searchResults}
                            onResultClick={handleSearchResultClick}
                        />
                    </div>
                )}
            </div>
        </header>
    );
};