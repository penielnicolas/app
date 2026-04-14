import API_URL from "./api";
import csrfService from "./csrf.service";

// Fonction utilitaire pour les requêtes protégées CSRF
const makeCsrfRequest = async (url, options = {}) => {
    let token;
    try {
        token = await csrfService.getCsrfToken();
    } catch (error) {
        console.error('Impossible de récupérer le token CSRF:', error);
        throw new Error('CSRF token unavailable');
    }

    const config = {
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            'xsrf-token': token, // Essayez avec ce header
            'x-csrf-token': token, // Et avec cet autre
            'csrf-token': token, // Et celui-ci aussi
        },
        ...options
    };

    const response = await fetch(url, config);

    // Si CSRF invalide, reset et relance une fois
    if (response.status === 403) {
        const errorData = await response.json().catch(() => ({}));
        if (errorData.code === 'EBADCSRFTOKEN' || errorData.message?.includes('CSRF')) {
            console.warn('CSRF token invalide, régénération...');
            csrfService.resetCsrfToken();
            token = await csrfService.getCsrfToken();

            config.headers['xsrf-token'] = token;
            config.headers['x-csrf-token'] = token;
            config.headers['csrf-token'] = token;

            return await fetch(url, config);
        }
    }

    return response;
};

class SearchService {
    searchAds = async () => { };
    getPreviewResults = async (tab, searchQuery) => {
        try {
            // Validation de la requête
            if (!searchQuery || typeof searchQuery !== 'string') {
                throw new Error('Requête de recherche invalide');
            }

            if (searchQuery.length > 100) {
                throw new Error('Requête de recherche trop longue');
            }

            const encodedQuery = encodeURIComponent(searchQuery);
            const response = await fetch(
                `${API_URL}/app/search/preview?tab=${tab}&q=${encodedQuery}`,
                {
                    method: 'GET',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                }
            );

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Search API error:', {
                    status: response.status,
                    statusText: response.statusText,
                    error: errorText
                });

                throw new Error(`Erreur ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();

            // Validation de la réponse
            if (!data || typeof data !== 'object') {
                throw new Error('Format de réponse invalide');
            }

            return data;

        } catch (error) {
            console.error('Error fetching preview results:', error);

            // Retourner une structure cohérente même en cas d'erreur
            return {
                success: false,
                error: error.message,
                results: []
            };
        }
    };

    // Service de recherche globale
    performGlobalSearch = async (query, options = {}) => {
        try {
            const { limit = 20, offset = 0 } = options;

            const response = await fetch(
                `${API_URL}/search/global?q=${encodeURIComponent(query)}&limit=${limit}&offset=${offset}`,
                {
                    method: 'GET',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }
            );

            if (!response.ok) {
                throw new Error('Erreur lors de la recherche globale');
            }

            return await response.json();
        } catch (error) {
            console.error('Global search error:', error);
            throw error;
        }
    };

    getSearchHistory = async () => {
        try {
            const response = await fetch(`${API_URL}/app/search/history`, {
                method: 'GET',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error('Failed to get user search history');
            }

            const data = await response.json();
            console.log(data)
            return data;
        } catch (error) {
            throw new Error(error);
        }
    };

    saveSearchHistory = async (query) => {
        try {
            const response = await makeCsrfRequest(`${API_URL}/app/search/history`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ query })
            });

            if (!response.ok) {
                throw new Error('Failed to save user search history');
            }

            const data = await response.json();
            return data;
        } catch (error) {
            throw new Error(error);
        }
    };

    clearSearchHistory = async () => {
        const response = await fetch(`${API_URL}/app/search/history`, {
            method: 'DELETE',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (!response.ok) {
            throw new Error('Failed to clear search history');
        }

        return await response.json();
    };

    removeSearchHistoryItem = async (query) => {
        const response = await fetch(`${API_URL}/app/search/history/item`, {
            method: 'DELETE',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ query })
        });

        if (!response.ok) {
            throw new Error('Failed to remove search item');
        }

        return await response.json();
    };
};

const searchService = new SearchService();

export default searchService;