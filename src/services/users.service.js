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

class UserService {
    trackPageView = async (pageData, technicalData = {}) => {
        try {
            // Requête simple sans gestion d'erreur complexe
            await makeCsrfRequest(`${API_URL}/account/activity/track`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ pageData, technicalData })
            });

            // Pas de .ok check pour ne pas bloquer
        } catch (error) {
            // Silence is golden - ne pas perturber l'UX
            console.log('Activity tracking failed (non-critical)');
        }
    };

    getUserActivities = async () => {
        try {
            const response = await fetch(`${API_URL}/account/activity/get`, {
                method: 'GET',
                credentials: 'include',
            });

            if (!response.ok) throw new Error('Failed to fetch activities');

            const data = await response.json();
            return data.activities || [];
        } catch (error) {
            console.error('Error fetching activities:', error);
            return [];
        }
    };

    deleteUserActivity = async (activityId) => {
        try {
            const response = await fetch(`${API_URL}/account/activity/${activityId}/delete`, {
                method: 'DELETE',
                credentials: 'include',
            });
            if (!response.ok) throw new Error('Failed to delete activity');
            return true;
        } catch (error) {
            console.error('Error deleting activity:', error);
            return false;
        }
    };

    clearUserActivities = async () => {
        try {
            const response = await fetch(`${API_URL}/account/activity/clear`, {
                method: 'DELETE',
                credentials: 'include',
            });
            if (!response.ok) throw new Error('Failed to clear activities');
            return true;
        } catch (error) {
            console.error('Error clearing activities:', error);
            return false;
        }
    };
};

const userService = new UserService();

export default userService;