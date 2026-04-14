import { useCallback, useMemo, useState } from "react";
import { validateSearchInput } from "../utils/searchSecurity";

export const useIntelligentSearch = (apps) => {
    const [query, setQuery] = useState('');
    const [securityWarning, setSecurityWarning] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const safeSetQuery = useCallback((newQuery) => {
        // 🔥 CORRECTION: Ne pas limiter la longueur immédiatement, laisser la validation le faire
        const validation = validateSearchInput(newQuery);
        if (!validation.isValid) {
            setSecurityWarning(validation.error);
            return;
        }

        setSecurityWarning('');
        // 🔥 CORRECTION: Ne pas appliquer sanitizeSearchQuery ici pour garder les espaces
        setQuery(newQuery);
    }, []);

    const searchResults = useMemo(() => {
        if (!apps || !Array.isArray(apps)) {
            return [];
        }

        // Si query vide, retourner des résultats vides
        if (!query.trim()) {
            return [];
        }

        const validation = validateSearchInput(query);
        if (!validation.isValid) {
            setSecurityWarning(validation.error);
            return [];
        }

        setSecurityWarning('');

        try {
            // 🔥 CORRECTION: Utiliser la query originale pour la recherche
            const lowerQuery = query.toLowerCase().trim();

            if (!lowerQuery || lowerQuery.length < 2) {
                return [];
            }

            // Filtrage sécurisé des apps valides
            const validApps = apps.filter(app =>
                app &&
                typeof app === 'object' &&
                app.name &&
                typeof app.name === 'string' &&
                app.url &&
                typeof app.url === 'string'
            );

            // Recherche intelligente avec pondération
            const results = validApps
                .map(app => {
                    const appName = app.name.toLowerCase();
                    const appDescription = (app.description || '').toLowerCase();
                    const appKeywords = (app.keywords || []).map(k => k.toLowerCase());

                    let score = 0;

                    // Recherche exacte (score élevé)
                    if (appName === lowerQuery) {
                        score += 100;
                    }

                    // Début du nom (bon score)
                    if (appName.startsWith(lowerQuery)) {
                        score += 50;
                    }

                    // Contenu dans le nom (score moyen)
                    if (appName.includes(lowerQuery)) {
                        score += 30;
                    }

                    // 🔥 NOUVEAU: Recherche par mots individuels
                    const queryWords = lowerQuery.split(/\s+/).filter(word => word.length > 2);
                    queryWords.forEach(word => {
                        if (appName.includes(word)) score += 15;
                        if (appDescription.includes(word)) score += 5;
                        if (appKeywords.some(keyword => keyword.includes(word))) score += 10;
                    });

                    // Dans la description (score faible)
                    if (appDescription.includes(lowerQuery)) {
                        score += 10;
                    }

                    // Dans les mots-clés (score moyen)
                    if (appKeywords.some(keyword => keyword.includes(lowerQuery))) {
                        score += 20;
                    }

                    return { ...app, score };
                })
                .filter(app => app.score > 0)
                .sort((a, b) => b.score - a.score)
                .slice(0, 8);

            return results;

        } catch (error) {
            console.error('❌ Erreur recherche sécurisée:', error);
            return [];
        }
    }, [query, apps]);

    const clearSearch = useCallback(() => {
        setQuery('');
        setSecurityWarning('');
    }, []);

    return {
        query,
        setQuery: safeSetQuery,
        searchResults,
        securityWarning,
        isLoading,
        clearSearch
    };
};