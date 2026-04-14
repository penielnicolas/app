const AUTH_URL = process.env.REACT_APP_AUTH_URL;

const getCreatePostRedirectPath = (currentUser) => {
    const NEXT_PATH = `/create-order`;
    const NEXT_PARAM = encodeURIComponent(NEXT_PATH); // ✅ sécurisation

    if (!currentUser) {
        return `${AUTH_URL}/signin?continue=${NEXT_PARAM}`;
    }

    if (!currentUser.isActive) {
        return `${AUTH_URL}/verify-account?continue=${NEXT_PARAM}`;
    }

    return NEXT_PATH;
};

export default getCreatePostRedirectPath;