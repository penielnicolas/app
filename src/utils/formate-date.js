export const formatPrice = (price, currency = 'EUR') => {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: currency
    }).format(price);
};

export const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
};

export const formatRelativeDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now - date;
    const diffInSeconds = Math.floor(diffInMs / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    const diffInWeeks = Math.floor(diffInDays / 7);
    const diffInMonths = Math.floor(diffInDays / 30);
    const diffInYears = Math.floor(diffInDays / 365);

    // Moins d'une minute
    if (diffInSeconds < 60) {
        return 'À l\'instant';
    }

    // Moins d'une heure
    if (diffInMinutes < 60) {
        // if (diffInMinutes === 1) {
        //     return '1 min.';
        // }
        return `${diffInMinutes}min`;
    }

    // Moins d'un jour
    if (diffInHours < 24) {
        // if (diffInHours === 1) {
        //     return '1 h.';
        // }
        return `${diffInHours}h`;
    }

    // Moins d'une semaine
    if (diffInDays < 7) {
        if (diffInDays === 1) {
            return 'Hier';
        }
        return `${diffInDays}j`;
    }

    // Moins d'un mois
    if (diffInWeeks < 4) {
        // if (diffInWeeks === 1) {
        //     return 'Il y a 1 semaine';
        // }
        return `${diffInWeeks}sem.`;
    }

    // Moins d'un an
    if (diffInMonths < 12) {
        // if (diffInMonths === 1) {
        //     return 'Il y a 1 mois';
        // }
        return `${diffInMonths}mois`;
    }

    // Plus d'un an
    if (diffInYears === 1) {
        return '1an';
    }
    return `${diffInYears}ans`;
};