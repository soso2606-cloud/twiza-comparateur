"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import Link from "next/link";

function ClientConnexionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/client/tableau-de-bord";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignIn() {
    setError("");
    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caract\u00e8res.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.push(redirect);
  }

  async function handleSignUp() {
    setError("");
    if (!name.trim()) {
      setError("Merci de renseigner votre nom.");
      return;
    }
    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caract\u00e8res.");
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      setLoading(false);
      setError(error.message);
      return;
    }
    if (data.user) {
      await supabase.from("clients").insert({
        id: data.user.id,
        name: name.trim(),
        phone: phone.trim() || null,
      });
    }
    setLoading(false);
    router.push(redirect);
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 py-12"
      style={{ backgroundColor: "#10312B" }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <h1 className="font-[family-name:var(--font-display)] text-2xl italic text-[#22201B]">
            Twiza Mobility
          </h1>
          <p className="mt-1 text-sm text-gray-500">Mon espace client</p>
        </div>

        <Tabs defaultValue="signin" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signin">Connexion</TabsTrigger>
            <TabsTrigger value="signup">Cr&eacute;er un compte</TabsTrigger>
          </TabsList>

          <TabsContent value="signin" className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="signin-email">Email</Label>
              <Input
                id="signin-email"
                type="email"
                placeholder="vous@exemple.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signin-password">Mot de passe</Label>
              <Input
                id="signin-password"
                type="password"
                placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="text-right">
              <Link
                href="/client/mot-de-passe-oublie"
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Mot de passe oubli&eacute; ?
              </Link>
            </div>
            {error && (
              <p className="text-sm font-medium" style={{ color: "#A8552E" }}>
                {error}
              </p>
            )}
            <Button
              className="w-full text-white"
              style={{ backgroundColor: "#C89B3C" }}
              onClick={handleSignIn}
              disabled={loading}
            >
              {loading ? "Connexion..." : "Se connecter"}
            </Button>
          </TabsContent>

          <TabsContent value="signup" className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="signup-name">Nom complet</Label>
              <Input
                id="signup-name"
                type="text"
                placeholder="Votre nom"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-phone">T&eacute;l&eacute;phone (facultatif)</Label>
              <Input
                id="signup-phone"
                type="tel"
                placeholder="06 12 34 56 78"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-email">Email</Label>
              <Input
                id="signup-email"
                type="email"
                placeholder="vous@exemple.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-password">Mot de passe</Label>
              <Input
                id="signup-password"
                type="password"
                placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && (
              <p className="text-sm font-medium" style={{ color: "#A8552E" }}>
                {error}
              </p>
            )}
            <Button
              className="w-full text-white"
              style={{ backgroundColor: "#C89B3C" }}
              onClick={handleSignUp}
              disabled={loading}
            >
              {loading ? "Cr\u00e9ation..." : "Cr\u00e9er mon compte"}
            </Button>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default function ClientConnexionPage() {
  return (
    <Suspense fallback={<div className="p-8">Chargement...</div>}>
      <ClientConnexionForm />
    </Suspense>
  );
}