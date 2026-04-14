// ✅ Patterns de détection optimisés pour la recherche
export const SUSPICIOUS_PATTERNS = [
    // Injection HTML/XSS
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi,
    /<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi,

    // Événements HTML dangereux
    /on\w+\s*=/gi,
    /javascript:/gi,
    /vbscript:/gi,
    /data:text\/html/gi,

    // Injection SQL basique
    /(\bUNION\b.*\bSELECT\b|\bINSERT\b.*\bINTO\b|\bDROP\b.*\bTABLE\b)/gi,

    // Commandes système dangereuses
    /(\bexec\s*\(|\bsystem\s*\(|\bshell_exec\s*\()/gi,

    // URLs suspectes (mais permettre les URLs simples)
    /(http|https|ftp):\/\/[^\s]*[<>\{\}\[\]]/gi,

    // Caractères de contrôle
    /[\x00-\x1F\x7F]/g,

    // Patterns de spam spécifiques
    /(bit\.ly|goo\.gl|tinyurl\.com|t\.co|cli\.gs)/gi,
    /(\bviagra\b|\bcialis\b|\bcasino\b|\bgambling\b|\bporn\b)/gi,
];

// ✅ Validation d'entrée optimisée pour la recherche
export const validateSearchInput = (input) => {
    if (typeof input !== 'string') {
        return { isValid: false, error: 'Type de recherche invalide' };
    }

    // Longueur
    if (input.length > 100) {
        return { isValid: false, error: 'Recherche trop longue (max 100 caractères)' };
    }

    // Recherche trop courte (mais permettre la suppression)
    if (input.length === 1) {
        return { isValid: true, error: '' }; // Permettre la saisie
    }

    // Contenu suspect
    for (const pattern of SUSPICIOUS_PATTERNS) {
        if (pattern.test(input)) {
            return { isValid: false, error: 'Terme de recherche non autorisé' };
        }
    }

    // Caractères dangereux (mais permettre les caractères de recherche normaux)
    const dangerousChars = /[<>'"`;|&$\\]/;
    if (dangerousChars.test(input)) {
        return { isValid: false, error: 'Caractères spéciaux non autorisés' };
    }

    return { isValid: true, error: '', cleaned: input.trim() };
};

// ✅ Nettoyage sécurisé optimisé
export const sanitizeSearchQuery = (input) => {
    if (typeof input !== 'string') return '';

    return input
        .trim()
        // Supprimer les caractères de contrôle
        .replace(/[\x00-\x09\x0B-\x0C\x0E-\x1F\x7F]/g, '')
        // Échapper les caractères HTML
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        // Normaliser les espaces
        .replace(/\s+/g, ' ')
        // Limiter la longueur
        .substring(0, 100);
};

// ✅ Encodage URL sécurisé
export const safeURLEncode = (query) => {
    const cleaned = sanitizeSearchQuery(query);
    return encodeURIComponent(cleaned);
};

// ✅ Validation d'URL interne
export const isValidInternalUrl = (url) => {
    try {
        const urlObj = new URL(url, window.location.origin);
        return urlObj.origin === window.location.origin &&
            urlObj.pathname.startsWith('/search');
    } catch {
        return false;
    }
};