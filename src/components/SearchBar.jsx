import { useState, useCallback, useRef, useEffect } from 'react';
import { Clock, X } from 'lucide-react';
import searchService from '../services/search.service';
import { useNavigate } from 'react-router-dom';
import { validateSearchInput } from '../utils/searchSecurity';
import '../styles/components/SearchBar.scss';

const CDN_URL = process.env.REACT_APP_CDN_URL;

// Composant principal
export default function SearchBar({ currentUser, onSearch }) {
    const [query, setQuery] = useState('');
    const [history, setHistory] = useState([]);
    const [showHistory, setShowHistory] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const wrapperRef = useRef(null);

    // Charger l’historique
    useEffect(() => {
        if (currentUser) {
            searchService.getSearchHistory().then(res => {
                if (res.success) setHistory(res.data.slice(0, 10));
            }).catch(console.error);
        }
    }, [currentUser]);

    const handleSearch = useCallback(async (e) => {
        e?.preventDefault();
        const validation = validateSearchInput(query);
        if (!validation.isValid) {
            setError(validation.error);
            return;
        }
        setError('');
        if (currentUser) {
            await searchService.saveSearchHistory(query);
            setHistory(prev => [query, ...prev.filter(h => h !== query)].slice(0, 10));
        }
        if (onSearch) onSearch(query);
        else navigate(`/search?q=${encodeURIComponent(query)}`);
        setShowHistory(false);
    }, [query, currentUser, onSearch, navigate]);

    const handleChange = (e) => {
        const val = e.target.value;
        const validation = validateSearchInput(val);
        if (!validation.isValid && val.length > 1) {
            setError(validation.error);
        } else {
            setError('');
        }
        setQuery(val);
    };

    const removeItem = async (item) => {
        if (currentUser) {
            await searchService.removeSearchHistoryItem(item);
            setHistory(prev => prev.filter(h => h !== item));
        }
    };

    const clearAll = async () => {
        if (currentUser) {
            await searchService.clearSearchHistory();
            setHistory([]);
        }
    };

    // Fermeture au clic externe
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                setShowHistory(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="searchbar" ref={wrapperRef}>
            <form onSubmit={handleSearch} className="searchbar__form">
                <div className="searchbar__input-wrapper">
                    <img
                        className='search-icon'
                        src={`${CDN_URL}/icons/logo-letter-bg.png`}
                        alt="adscity-logo"
                    />
                    <input
                        type="text"
                        value={query}
                        onChange={handleChange}
                        onFocus={() => setShowHistory(true)}
                        placeholder="Rechercher..."
                        className={error ? 'error' : ''}
                    />
                    {query && (
                        <button type="button" className="clear-btn" onClick={() => setQuery('')}>
                            <X size={16} />
                        </button>
                    )}
                </div>
                <button type="submit" disabled={!query.trim() || !!error}>
                    OK
                </button>
            </form>

            {showHistory && history.length > 0 && (
                <div className="search-history">
                    <div className="history-header">
                        <span>Récentes</span>
                        <button onClick={clearAll}>Tout effacer</button>
                    </div>
                    {history.map(item => (
                        <div key={item} className="history-item">
                            <span onClick={() => {
                                setQuery(item);
                                handleSearch();
                            }}>
                                <Clock size={18} />
                                {item}
                            </span>
                            <button onClick={() => removeItem(item)}>
                                <X size={12} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
            {error && <div className="search-error">{error}</div>}
        </div>
    );
}