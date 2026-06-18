"use client";

import { FormEvent, useEffect, useState } from "react";
import styles from "./WaitlistAdmin.module.css";

type WaitlistEntry = {
  email: string;
  createdAt: string;
  source: string;
};

const STORAGE_KEY = "credible-waitlist-admin-secret";

export function WaitlistAdmin() {
  const [secret, setSecret] = useState("");
  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const [unlocked, setUnlocked] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);

    if (saved) {
      setSecret(saved);
      void loadEntries(saved);
    }
  }, []);

  async function loadEntries(adminSecret: string) {
    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/waitlist", {
        headers: {
          Authorization: `Bearer ${adminSecret}`,
        },
      });

      const data = (await response.json()) as {
        entries?: WaitlistEntry[];
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error ?? "Unable to load waitlist.");
      }

      setEntries(data.entries ?? []);
      setUnlocked(true);
      setStatus("idle");
    } catch (error) {
      setStatus("error");
      setUnlocked(false);
      setMessage(
        error instanceof Error ? error.message : "Unable to load waitlist.",
      );
      setEntries([]);
    }
  }

  async function handleUnlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = secret.trim();

    if (!trimmed) {
      setStatus("error");
      setMessage("Enter your admin secret.");
      return;
    }

    sessionStorage.setItem(STORAGE_KEY, trimmed);
    await loadEntries(trimmed);
  }

  function handleSignOut() {
    sessionStorage.removeItem(STORAGE_KEY);
    setSecret("");
    setEntries([]);
    setUnlocked(false);
    setStatus("idle");
    setMessage("");
  }

  function exportCsv() {
    if (!entries.length) return;

    const rows = [
      ["email", "createdAt", "source"],
      ...entries.map((entry) => [entry.email, entry.createdAt, entry.source]),
    ];

    const csv = rows
      .map((row) =>
        row.map((value) => `"${value.replaceAll('"', '""')}"`).join(","),
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `credible-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Credible</p>
          <h1 className={styles.title}>Waitlist</h1>
          <p className={styles.subtitle}>
            View and export emails collected from the landing page.
          </p>
        </header>

        <form className={styles.unlockForm} onSubmit={handleUnlock}>
          <label className={styles.label} htmlFor="admin-secret">
            Admin secret
          </label>
          <div className={styles.unlockRow}>
            <input
              id="admin-secret"
              type="password"
              autoComplete="current-password"
              placeholder="Enter WAITLIST_ADMIN_SECRET"
              value={secret}
              onChange={(event) => setSecret(event.target.value)}
              className={styles.input}
            />
            <button type="submit" className={styles.button} disabled={status === "loading"}>
              {status === "loading" ? "Loading…" : "Unlock"}
            </button>
          </div>
        </form>

        {message ? (
          <p className={status === "error" ? styles.error : styles.note} role="status">
            {message}
          </p>
        ) : null}

        {unlocked && status !== "loading" ? (
          <section className={styles.results}>
            <div className={styles.toolbar}>
              <p className={styles.count}>
                {entries.length} email{entries.length === 1 ? "" : "s"}
              </p>
              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={() => void loadEntries(secret)}
                >
                  Refresh
                </button>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={exportCsv}
                  disabled={!entries.length}
                >
                  Export CSV
                </button>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={handleSignOut}
                >
                  Sign out
                </button>
              </div>
            </div>

            {entries.length ? (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((entry) => (
                      <tr key={`${entry.email}-${entry.createdAt}`}>
                        <td>{entry.email}</td>
                        <td>{new Date(entry.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className={styles.note}>No signups yet.</p>
            )}
          </section>
        ) : null}
      </div>
    </main>
  );
}
