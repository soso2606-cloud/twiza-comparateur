"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import Link from "next/link";

export default function ClientMotDePasseOubliePage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email) {
      setError("Veuillez saisir votre adresse email.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + "/client/nouveau-mot-de-passe",
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setSent(true);
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 py-12"
      style={{ backgroundColor: "#10312B" }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Mot de passe oubli&eacute;</h1>
          <p className="mt-1 text-sm text-gray-500">Twiza Mobility &mdash; Mon espace client</p>
        </div>

        {sent ? (
          <div className="space-y-6 text-center">
            <p className="text-sm text-gray-600">
              Si un compte existe avec cette adresse email, un lien de
              r&eacute;initialisation vient de vous &ecirc;tre envoy&eacute;.
            </p>
            <Link
              href="/client/connexion"
              className="block text-sm font-medium hover:underline"
              style={{ color: "#A8552E" }}
            >
              Retour &agrave; la connexion
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reset-email">Email</Label>
              <Input
                id="reset-email"
                type="email"
                placeholder="vous@exemple.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
              {loading ? "Envoi..." : "Envoyer le lien"}
            </Button>
            <div className="text-right">
              <Link
                href="/client/connexion"
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Retour &agrave; la connexion
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
