"use client";

import { signIn, useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const router = useRouter();
    const { status } = useSession();

    // If user is already logged in, redirect to /
    useEffect(() => {
        // Only redirect if already logged in before submitting the form
        if (status === "authenticated" && !email && !password) {
        router.push("/");
        }
    }, [status, router, email, password]);

    async function handleSubmit(e) {
        e.preventDefault();
        const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
        });

        if (!res.error) {
        router.push("/");
        router.refresh();
        }
        else alert("Invalid login");
    }

    // Optionally, you can show nothing (or a spinner) while checking session
    if (status === "loading") return <p>Checking session...</p>;

    return (
        <div>
        <h1>Staff Login</h1>
        <p>For Coordinators and Depot Staff. Requesters do not need to log in.</p>
        <form onSubmit={handleSubmit}>
            <input
            type="text"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            />
            <br /> <br />
            <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            />
            <br /> <br />
            <button type="submit">Login</button>
        </form>
        </div>
    );
}