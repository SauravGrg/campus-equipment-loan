"use client";

import { signIn, getSession, useSession } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./styles.module.css";

// The staff login form (used on the home page and on /login).
export default function LoginForm() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const router = useRouter();
    const { data: session, status } = useSession();

    async function handleSubmit(e) {
        e.preventDefault();
        const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
        });

        if (!res.error) {
        // Send each role straight to their own page
        const newSession = await getSession();
        if (newSession.user.role === "depot") router.push("/depot");
        else router.push("/coordinator");
        router.refresh();
        }
        else alert("Invalid login");
    }

    if (status === "loading") return <p>Checking session...</p>;

    // Already logged in: show where to go instead of the form
    if (status === "authenticated") {
        return (
        <div>
            <p>You are logged in as {session.user.email}.</p>
            {session.user.role === "coordinator" && <p><Link href="/coordinator">Go to Coordinator page</Link></p>}
            {session.user.role === "depot" && <p><Link href="/depot">Go to Depot page</Link></p>}
        </div>
        );
    }

    return (
        <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label><br />
        <input
            id="email"
            type="text"
            className={styles.login_input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
        />
        <br /><br />
        <label htmlFor="password">Password</label><br />
        <input
            id="password"
            className={styles.login_input}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
        />
        <br /><br />
        <button type="submit">Log in</button>
        </form>
    );
}
