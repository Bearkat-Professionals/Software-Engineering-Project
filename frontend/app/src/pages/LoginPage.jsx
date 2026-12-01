// Sign-in form. A failed attempt keeps the username and shows the server's message.
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { useMessages } from "../components/Messages";

export default function LoginPage() {

    const { login } = useAuth();
    const { showMessage, clearMessage } = useMessages();
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [waiting, setWaiting] = useState(false);
    const ended = params.get("ended");
    const restored = params.get("restored");

    useEffect(() => {

        // The API adds ended=1 when a session times out on another page.
        if (ended) showMessage("error", "Your session ended. Sign in again to continue.");
    
        // A restore sends the admin here with the backup's name in the URL.
        if (restored) {
            showMessage(
                "success",
                `Restored ${restored}. Everyone has been signed out. Sign in again.`,
            );
        }
    
    }, [ended, restored, showMessage]);

    async function onSubmit(event) {

        event.preventDefault();
        // Drop the previous error so a successful sign-in does not keep it on screen.
        clearMessage();
        setWaiting(true);

        try {

            await login(username, password);
            // Follow next only when it is a path on this site, not an outside address.
            const next = params.get("next");
            const dest = next && next.startsWith("/") && !next.startsWith("//") ? next: "/scans";

            navigate(dest, { replace: true });

        } catch (err) {

            showMessage("error", err.message);

        } finally {

            setWaiting(false);

        }

    }

    return (

        <main className="login-page">

            <h1 className="brand-title">Network Device Scanner</h1>

            <p className="login-lead">Sign in</p>

            <form className="login-form" onSubmit={onSubmit} autoComplete="off">

                <label>

                    Username

                    <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" />

                </label>

                <label>

                    Password

                    <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
                    
                </label>

                <button type="submit" disabled={waiting}>Sign in</button>

            </form>

        </main>

    );

}