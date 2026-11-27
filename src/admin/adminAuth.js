const SESSION_KEY = "sundayClubAdminSignedIn";

export function checkAdminCredentials(username, password) {
    const expectedUsername = import.meta.env.VITE_ADMIN_USERNAME || "admin";
    const expectedPassword = import.meta.env.VITE_ADMIN_PASSWORD || "sundayclub-demo";
    return username === expectedUsername && password === expectedPassword;
}

export function isAdminSignedIn() {
    try {
        return sessionStorage.getItem(SESSION_KEY) === "true";
    } catch {
        return false;
    }
}

export function signInAdmin() {
    sessionStorage.setItem(SESSION_KEY, "true");
}

export function signOutAdmin() {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem("adminToken");
}
