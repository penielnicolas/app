import { analyticsService } from "../services/analytics";

const API_URL = process.env.REACT_APP_API_URL;
const ADSCITY_ANALYTICS_ENDPOINT = `${API_URL}/analytics/event/track`;

export const trackEvent = async (eventName, payload = {}) => {
    try {
        const event = {
            eventName,
            timestamp: new Date().toISOString(),

            // contexte global
            subdomain: window.location.hostname.split('.')[0],
            pageUrl: window.location.href,
            referrer: document.referrer || null,

            // device
            device: window.innerWidth <= 768 ? 'MOBILE' : 'DESKTOP',

            // contexte métier (fourni par l’appelant)
            ...payload
        };

        // Beacon prioritaire (non bloquant)
        if (navigator.sendBeacon) {
            navigator.sendBeacon(
                ADSCITY_ANALYTICS_ENDPOINT,
                JSON.stringify(event)
            )
        } else {
            await analyticsService.trackEvent(event);
        }
    } catch (error) {
        // Jamais casser l’UX
        console.warn('Analytics error', error)
    }
}