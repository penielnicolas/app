const CDN_URL = process.env.REACT_APP_CDN_URL;

// Détection de patterns suspects
export const suspicious = [
    /<script/i, /javascript:/i, /on\w+=/i,
    /http:\/\/|https:\/\//i, /@\w+\.\w+/i
];

export const logos = {
    textBlueWithoutBg: require('../assets/icons/blue-no-bg.png'),
    letterWhiteBgBlue: require('../assets/icons/logo-letter-bg.png'),
    letterBlueBgWhite: require('../assets/icons/logo-letter-light.png'),
    textWhiteBgBlue: require('../assets/icons/logo-text-bg.png'),
    textBlueBgWhite: require('../assets/icons/logo-text-light.png'),
    textWhiteWithoutBg: require('../assets/icons/white-no-bg.png'),
};

export const appConfigs = {
    adscity: {
        name: "AdsCity",
        url: "https://adscity.net",
        cdnUrl: `${CDN_URL}/adscity/`,
        assets: {
            icons: `${CDN_URL}/adscity/icons/`,
            images: `${CDN_URL}/adscity/images/`,
            fonts: `${CDN_URL}/adscity/fonts/`
        }
    },
    market: {
        name: "Market",
        url: "https://market.adscity.net",
        cdnUrl: `${CDN_URL}/market/`,
        assets: {
            icons: `${CDN_URL}/market/icons/`,
            images: `${CDN_URL}/market/images/`,
            fonts: `${CDN_URL}/market/fonts/`
        }
    },
    realty: { /* ... */ },
    services: { /* ... */ }
};

export const apps = [
    {
        icon: `${CDN_URL}/icons/market.png`,
        name: "Market",
        url: "https://market.adscity.net",
        keywords: ["market-place", "e-commerce", "trading", "delievering"]
    },
    {
        icon: `${CDN_URL}/icons/realty.png`,
        name: "Realty",
        url: "https://realty.adscity.net",
        keywords: ["realty", "real-estate", "rental", "sell", "property", "immobilier"]
    },
    {
        icon: `${CDN_URL}/icons/services.png`,
        name: "Services",
        url: "https://services.adscity.net",
        keywords: ["services", "performers", "artists", "artisans"]
    },
];

// Fonction de recherche intelligente
export const intelligentSearch = (query) => {
    const lowerQuery = query.toLowerCase().trim();

    if (!lowerQuery) return [];

    // 1. Recherche par nom d'application exact
    const exactAppMatch = apps.find(app =>
        app.name.toLowerCase() === lowerQuery
    );
    if (exactAppMatch) return [exactAppMatch];

    // 2. Recherche par mots-clés
    const keywordMatches = apps.filter(app =>
        app.keywords.some(keyword =>
            lowerQuery.includes(keyword.toLowerCase())
        )
    );

    // 3. Recherche par nom partiel
    const partialMatches = apps.filter(app =>
        app.name.toLowerCase().includes(lowerQuery) ||
        lowerQuery.includes(app.name.toLowerCase())
    );

    // Fusionner et dédupliquer les résultats
    const allMatches = [...keywordMatches, ...partialMatches];
    const uniqueMatches = allMatches.filter((app, index, self) =>
        index === self.findIndex(a => a.name === app.name)
    );

    return uniqueMatches.slice(0, 5); // Limiter à 5 résultats
};

export const currentUser = {
    firstName: "Nicolas",
    lastName: "N'DAH",
    displayName: "Nicolas N'DAH",
    email: "nicolas@gmail.com",
    phone: "8 (901) 708-70-27",
    avatar: require('../imgs/avatar.png'),
    addresses: {
        home: "2-ya Krasnodarskaya 113, 1",
        work: null
    },
    wallet: {
        balance: 0
    }
};