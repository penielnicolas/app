import { useEffect, useState, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import searchService from "../services/search.service";
import { useActivityTracker } from "../hooks/useActivityTracker";
import Loading from "../components/ui/Loading";
import { validateSearchInput, safeURLEncode } from "../utils/searchSecurity";
import Avatar from "../components/ui/Avatar";
import '../styles/pages/SearchResults.scss';

const HOME_URL = process.env.REACT_APP_HOME_URL;
const ADS_URL = process.env.REACT_APP_ADS_URL;
// const BEAUTY_URL = process.env.REACT_APP_BEAUTY_URL;
// const PHARMA_URL = process.env.REACT_APP_PHARMA_URL;
// const HOUSING_URL = process.env.REACT_APP_HOUSING_URL;
// const JOBS_URL = process.env.REACT_APP_JOBS_URL;
const MARKET_URL = process.env.REACT_APP_MARKET_URL;

const tabs = [
    { id: 'all', name: 'Tous', url: HOME_URL },
    { id: 'ads', name: 'Annonces', url: ADS_URL },
    { id: 'users', name: 'Utilisateurs', url: HOME_URL },
    { id: 'market', name: 'Marché', url: MARKET_URL },
    { id: 'auto', name: 'Automobile', url: HOME_URL },
    { id: 'realty', name: 'Immobilier', url: HOME_URL },
    { id: 'services', name: 'Services', url: HOME_URL },
    // { id: 'beauty', name: 'Beauté', url: BEAUTY_URL },
    // { id: 'pharma', name: 'Pharma', url: PHARMA_URL },
    // { id: 'housing', name: 'Logis', url: HOUSING_URL },
    // { id: 'jobs', name: 'Emplois', url: JOBS_URL },
];

export default function SearchResults({ currentUser }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const location = useLocation();
    const navigate = useNavigate();

    useActivityTracker(currentUser?.id);

    // Extraire et valider la requête de recherche de l'URL
    const extractSearchQuery = useCallback(() => {
        try {
            const urlParams = new URLSearchParams(location.search);
            let rawQuery = urlParams.get('q') || '';

            console.log('🔍 Query brute de l\'URL:', rawQuery);

            if (rawQuery) {
                rawQuery = decodeURIComponent(rawQuery);
                console.log('🔍 Query décodée:', rawQuery);
            }

            const validation = validateSearchInput(rawQuery);
            console.log('✅ Validation résultat:', validation);

            if (validation.isValid && validation.cleaned.trim()) {
                return validation.cleaned.trim();
            }

            return '';
        } catch (error) {
            console.error('❌ Erreur extraction query:', error);
            return '';
        }
    }, [location.search]);

    // Charger la recherche au montage et quand l'URL change
    useEffect(() => {
        const searchQuery = extractSearchQuery();
        console.log('🎯 Query extraite pour recherche:', searchQuery);

        if (searchQuery && searchQuery.trim()) {
            setQuery(searchQuery);
            performSearch(searchQuery);
        } else {
            setQuery('');
            setResults([]);
            setError('Aucune requête de recherche valide');
        }
    }, [extractSearchQuery]);

    // Effectuer la recherche
    const performSearch = useCallback(async (searchQuery, tab = activeTab) => {
        if (!searchQuery || !searchQuery.trim()) {
            console.log('⚠️ Recherche annulée: query vide');
            setResults([]);
            setError('Veuillez entrer une requête de recherche');
            return;
        }

        console.log('🚀 Lancement recherche:', { query: searchQuery, tab });

        setLoading(true);
        setError('');

        try {
            console.log('🔎 Recherche prévisualisation...');
            const searchData = await searchService.getPreviewResults(tab, searchQuery);

            console.log('📊 Données reçues:', searchData);

            // STRUCTURE SIMPLIFIÉE - Le backend envoie toujours un tableau dans data.results
            let formattedResults = [];

            if (searchData && searchData.success && searchData.data) {
                formattedResults = searchData.data.results || [];
            }

            console.log('🎯 Résultats formatés:', formattedResults);

            setResults(formattedResults);

            if (formattedResults.length === 0) {
                setError(`Aucun résultat trouvé pour "${searchQuery}" dans ${tab}`);
            }

        } catch (err) {
            console.error('❌ Erreur recherche:', err);
            setError(err.message || 'Erreur lors de la recherche');
            setResults([]);
        } finally {
            setLoading(false);
        }
    }, [activeTab]);

    // Changer d'onglet
    const handleTabChange = useCallback((tab) => {
        setActiveTab(tab);
        if (query.trim()) {
            performSearch(query, tab);
        }
    }, [query, performSearch]);

    // Obtenir l'URL complète pour "Voir tous"
    const getSeeAllUrl = useCallback((tabId) => {
        const currentTab = tabs.find(tab => tab.id === tabId);
        if (!currentTab) return HOME_URL;

        const baseUrl = currentTab.url || HOME_URL;
        const encodedQuery = safeURLEncode(query);

        // Pour l'onglet "all", utiliser la recherche globale
        if (tabId === 'all') {
            return `${baseUrl}/search?q=${encodedQuery}`;
        }

        // Pour les sous-domaines spécifiques
        return `${baseUrl}/search?q=${encodedQuery}`;
    }, [query, tabs]);

    // Obtenir le contenu de l'onglet
    const getTabContent = useCallback(() => {
        const currentTab = tabs.find(tab => tab.id === activeTab);
        const seeAllUrl = getSeeAllUrl(activeTab);

        return (
            <div className="tab-content">
                {/* <div className="tab-header">
                    <h2>
                        {activeTab === 'all'
                            ? `Résultats pour "${query}" dans tous les domaines`
                            : `Résultats pour "${query}" dans ${currentTab?.name}`
                        }
                    </h2>

                    {query && (
                        <a
                            href={seeAllUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="see-all-link"
                        >
                            {activeTab === 'all'
                                ? 'Voir tous les résultats sur adscity.net →'
                                : `Voir tous les résultats sur ${currentTab?.name} →`
                            }
                        </a>
                    )}
                </div> */}

                {/* Contenu spécifique au sous-domaine */}
                <div className="results-preview">
                    {loading ? (
                        <Loading />
                    ) : (
                        <SearchResultsPreview
                            tab={activeTab}
                            query={query}
                            results={results}
                        />
                    )}
                </div>
            </div>
        );
    }, [activeTab, query, results, loading, getSeeAllUrl]);

    // Recherche manuelle (si vous ajoutez une barre de recherche)
    const handleSearch = useCallback((newQuery) => {
        const validation = validateSearchInput(newQuery);
        if (!validation.isValid) {
            setError(validation.error);
            return;
        }

        // Mettre à jour l'URL
        const encodedQuery = safeURLEncode(newQuery);
        navigate(`/search?q=${encodedQuery}`, { replace: true });

        setQuery(newQuery);
        setSearchQuery(newQuery);
        performSearch(newQuery);
    }, [navigate, performSearch]);

    return (
        <div className="search-results-page">
            <div className="tabs-container">
                <div className="tabs-header">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => handleTabChange(tab.id)}
                            disabled={loading}
                        >
                            {tab.name}
                            {loading && activeTab === tab.id && (
                                <span className="loading-dot"></span>
                            )}
                        </button>
                    ))}
                </div>

                <div className="tabs-content">
                    {getTabContent()}
                </div>
            </div>
        </div>
    );
};

// Composant de prévisualisation des résultats
const SearchResultsPreview = ({ tab, query, results }) => {
    if (!query || !query.trim()) {
        return (
            <div className="no-query">
                <div className="no-query-icon">🔍</div>
                <h3>Aucune recherche effectuée</h3>
                <p>Entrez une requête de recherche pour voir les résultats</p>
            </div>
        );
    }

    if (results.length === 0) {
        return (
            <div className="no-results">
                <div className="no-results-icon">🔍</div>
                <h3>Aucun résultat trouvé</h3>
                <p>Aucun résultat pour "{query}" dans {tab}</p>
                <div className="suggestions">
                    <p>Suggestions :</p>
                    <ul>
                        <li>Vérifiez l'orthographe</li>
                        <li>Utilisez des termes plus généraux</li>
                        <li>Essayez d'autres mots-clés</li>
                    </ul>
                </div>
            </div>
        );
    }

    return (
        <div className="preview-results">
            <div className="results-grid">
                {results.map((result, index) => (
                    <div key={result.id || index} className="preview-item">
                        <div className="preview-header">
                            {result.image && result.type === "ad" ? (
                                <div className="preview-image">
                                    <img
                                        src={result.image?.url}
                                        alt={result.title}
                                        onError={(e) => {
                                            e.target.style.display = 'none';
                                        }}
                                    />
                                </div>
                            ) : result.image && result.type === "user" && (
                                <div className="preview-image">
                                    <Avatar
                                        source={result.image}
                                        alt={result.title}
                                        size="sm"
                                    />
                                </div>
                            )}
                            <div>
                                <h4 className="preview-title">{result.title}</h4>
                                {result.url && (
                                    <a
                                        href={`${ADS_URL}/${result.url}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="preview-link"
                                    >
                                        {`${ADS_URL}/${result.url}`}
                                    </a>
                                )}

                            </div>
                        </div>
                        <div className="preview-content">
                            {result.description && (
                                <p className="preview-description">{result.description}</p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};