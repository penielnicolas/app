import API_URL from "./api";

class AuthService {
    whoami = async () => {
        const resp = await fetch(`${API_URL}/auth/whoami`, {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!resp.ok) {
            throw new Error("Failed to get currentUser");
        }

        const data = await resp.json();

        return data;
    };

    logout = async () => {
        const resp = await fetch(`${API_URL}/auth/logout`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!resp.ok) {
            throw new Error("Failed to get currentUser");
        }

        const data = await resp.json();

        return data;
    }
};

const authService = new AuthService();

export default authService;

