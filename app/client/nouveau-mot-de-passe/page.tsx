"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function ClientNouveauMotDePassePage() {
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
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const query = new URLSearchParams(window.location.search);
      const errDescription =
        hash.get("error_description") || query.get("error_description");
      if (errDescription) {
        setLinkError(decodeURIComponent(errDescription.replace(/\+/g, " ")));
        setChecking(false);
        return;
      }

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

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!mounted) return;
      if (session) {
        setReady(true);
      } else {
        setLinkError(
          "Aucun lien de r\u00e9initialisation valide n'a \u00e9t\u00e9 d\u00e9tect\u00e9. Le lien a peut-\u00eatre expir\u00e9 (validit\u00e9 1h) ou a d\u00e9j\u00e0 \u00e9t\u00e9 utilis\u00e9."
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
      setError("Le mot de passe doit contenir au moins 6 caract\u00e8res.");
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
    router.push("/client/tableau-de-bord");
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 py-12"
      style={{ backgroundColor: "#10312B" }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Nouveau mot de passe</h1>
          <p className="mt-1 text-sm text-gray-500">Twiza Mobility &mdash; Mon espace client</p>
        </div>

        {checking ? (
          <p className="text-center text-sm text-gray-500">V&eacute;rification du lien...</p>
        ) : ready ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">Nouveau mot de passe</Label>
              <Input
                id="new-password"
                type="password"
                placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirmer le mot de passe</Label>
              <Input
                id="confirm-password"
                type="password"
                placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>
            {error && (
              <p className="text-sm font-medium" style={{ color: "#A8552E" }}>
                {error}
              </p>
            )}
            <Button
              type="submit"
              className="w-full text-white"
              style={{ backgroundColor: "#C89B3C" }}
              disabled={loading}
            >
              {loading ? "Mise \u00e0 jour..." : "D\u00e9finir le nouveau mot de passe"}
            </Button>
          </form>
        ) : (
          <div className="space-y-4 text-center">
            <p className="text-sm font-medium" style={{ color: "#A8552E" }}>
              {linkError || "Ouvrez cette page depuis le lien re\u00e7u par email."}
            </p>
            <a
              href="/client/mot-de-passe-oublie"
              className="block text-sm font-medium hover:underline"
              style={{ color: "#A8552E" }}
            >
              Redemander un lien
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
