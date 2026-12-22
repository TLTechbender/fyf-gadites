"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { apiFetch } from "@/lib/api/client";

export function LoginForm({ demoMode }: { demoMode: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await apiFetch("/api/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      router.replace("/admin/content");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="a-login">
      <aside className="a-login-brand">
        <span className="a-login-logo">
          <Sparkles size={20} aria-hidden="true" /> FYF Admin
        </span>
        <h1>
          Your site,
          <br />
          your words.
        </h1>
        <p>Edit the page, read the registrations, publish when you’re ready.</p>
        <span className="a-login-spark a-login-spark-1" aria-hidden="true" />
        <span className="a-login-spark a-login-spark-2" aria-hidden="true" />
      </aside>
      <main className="a-login-main">
        <form className="a-login-card" onSubmit={submit}>
          <h2>Welcome back</h2>
          <p className="a-muted">Sign in to manage the site.</p>
          {demoMode && (
            <p className="a-login-hint">
              Demo mode: <code>admin@fyf.local</code> / <code>fyf-demo</code>
            </p>
          )}
          <label className="a-field">
            <span>Email</span>
            <input
              className="a-input"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label className="a-field">
            <span>Password</span>
            <input
              className="a-input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          {error && (
            <p className="a-error" role="alert">
              {error}
            </p>
          )}
          <button className="a-btn a-btn-block" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </main>
    </div>
  );
}
