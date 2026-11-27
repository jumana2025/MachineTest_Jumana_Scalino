import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { checkAdminCredentials, isAdminSignedIn, signInAdmin } from "../../admin/adminAuth";

export default function AdminLogin() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const location = useLocation();
    const navigate = useNavigate();

    if (isAdminSignedIn()) return <Navigate to="/admin" replace />;

    function submit(event) {
        event.preventDefault();
        if (!checkAdminCredentials(username, password)) {
            setError("Those credentials don’t match. Please try again.");
            return;
        }
        signInAdmin();
        navigate(location.state?.from?.pathname || "/admin", { replace: true });
    }

    return (
        <main className="admin-login-page">
            <Link className="admin-back-link" to="/">← Back to Sunday Club</Link>
            <form className="admin-login-card" onSubmit={submit}>
                <p className="eyebrow">SUNDAY CLUB</p>
                <h1>Admin sign in</h1>
                <p>Use the local demo credentials to manage café content.</p>
                <label htmlFor="admin-username">Username</label>
                <input id="admin-username" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required />
                <label htmlFor="admin-password">Password</label>
                <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
                {error && <p className="form-message form-error" role="alert">{error}</p>}
                <button className="button button-dark" type="submit">Sign in</button>
                <p className="admin-auth-note">This demo sign-in is stored in this browser session. The API documentation does not include a server-side admin login.</p>
            </form>
        </main>
    );
}
