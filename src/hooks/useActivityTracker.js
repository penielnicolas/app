import { useEffect, useRef } from "react";
import userService from "../services/users.service";
import { useLocation } from "react-router-dom";

export const  useActivityTracker = (userId) => {
    const location = useLocation();
    const lastTracked = useRef('');

    useEffect(() => {
        if (!userId || location.pathname === lastTracked.current) return;

        setTimeout(() => {
            const pageData = {
                pageTitle: document.title,
                pageUrl: window.location.href,
                pagePath: location.pathname
            };

            // Envoyer seulement userAgent, le backend gère le reste
            const technicalData = {
                userAgent: navigator.userAgent
            };

            userService.trackPageView(pageData, technicalData);
            lastTracked.current = location.pathname;
        }, 100);
        
    }, [location.pathname, userId]);
};