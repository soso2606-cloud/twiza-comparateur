"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function NouveauMotDePassePage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [linkError, setLinkError] = useState("");
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function handleRecoveryLink() {
      // 1) Supabase can report an error directly in the URL (expired link,
      // already used, redirect URL not whitelisted, etc). Surface it instead
      // of silently failing.
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const query = new URLSearchParams(window.location.search);
      const errDescription =
        hash.get("error_description") || query.get("error_description");
      if (errDescription) {
        setLinkError(decodeURIComponent(errDescription.replace(/\+/g, " ")));
        setChecking(false);
        return;
      }

      // 2) PKCE flow: URL looks like ?code=xxxx and must be exchanged
      // explicitly for a session.
      const code = query.get("code");
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (!mounted) return;
        if (error) {
          setLinkError(error.message);
          setChecking(false);
          return;
        }
        setReady(true);
        setChecking(false);
        return;
      }

      // 3) Implicit flow: tokens arrive in the URL hash and should already
      // have been picked up automatically by the client (detectSessionInUrl).
      // We still check explicitly rather than trusting a silent race.
      const accessToken = hash.get("access_token");
      const refreshToken = hash.get("refresh_token");
      if (accessToken && refreshToken) {
        const { error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (!mounted) return;
        if (error) {
          setLinkError(error.message);
          setChecking(false);
          return;
        }
        setReady(true);
        setChecking(false);
        return;
      }

      // 4) Fallback: maybe a session already exists (e.g. page reloaded
      // after the token was already consumed once).
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!mounted) return;
      if (session) {
        setReady(true);
      } else {
        setLinkError(
          "Aucun lien de réinitialisation valide n'a été détecté. Le lien a peut-être expiré (validité 1h) ou a déjà été utilisé."
        );
      }
      setChecking(false);
    }

    handleRecoveryLink();

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (mounted && session && (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN")) {
        setReady(true);
        setLinkError("");
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (password !== confirm) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.push("/agence/tableau-de-bord");
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 py-12"
      style={{ backgroundColor: "#0C2340" }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Nouveau mot de passe</h1>
          <p className="mt-1 text-sm text-gray-500">Twiza Mobility — Espace agences</p>
        </div>

        {checking ? (
          <p className="text-center text-sm text-gray-500">Vérification du lien…</p>
        ) : ready ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">Nouveau mot de passe</Label>
              <Input
                id="new-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirmer le mot de passe</Label>
              <Input
                id="confirm-password"
                type="password"
                placeholder="••••••••"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>
            {error && (
              <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
                {error}
              </p>
            )}
            <Button
              type="submit"
              className="w-full text-white"
              style={{ backgroundColor: "#B67B57" }}
              disabled={loading}
            >
              {loading ? "Mise à jour…" : "Définir le nouveau mot de passe"}
            </Button>
          </form>
        ) : (
          <div className="space-y-4 text-center">
            <p className="text-sm font-medium" style={{ color: "#B8442B" }}>
              {linkError || "Ouvrez cette page depuis le lien reçu par email."}
            </p>
            <a
              href="/agence/mot-de-passe-oublie"
              className="block text-sm font-medium hover:underline"
              style={{ color: "#B67B57" }}
            >
              Redemander un lien
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

