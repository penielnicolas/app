const API_URL = process.env.REACT_APP_API_URL;

export const analyticsService = {
    trackEvent: async (event) => {
        await fetch(`${API_URL}/analytics/event/track`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(event),
            keepalive: true
        });
    },
}

