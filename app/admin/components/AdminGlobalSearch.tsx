"use client";

import { useEffect, useRef, useState } from "react";
import { Search, Building2, User, Calendar, X } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";

type SearchResult = {
  result_type: "agence" | "client" | "reservation";
  id: string;
  title: string;
  subtitle: string | null;
};

const TYPE_LABELS: Record<SearchResult["result_type"], string> = {
  agence: "Agence",
  client: "Client",
  reservation: "Réservation",
};

const TYPE_ICONS: Record<SearchResult["result_type"], typeof Building2> = {
  agence: Building2,
  client: User,
  reservation: Calendar,
};

export function AdminGlobalSearch({
  onNavigate,
  onOpenAgency,
}: {
  onNavigate: (tabId: string) => void;
  onOpenAgency: (agencyId: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const timeout = setTimeout(async () => {
      const { data, error } = await supabase.rpc("admin_global_search", {
        p_query: query.trim(),
      });
      if (!error) {
        setResults((data as SearchResult[]) ?? []);
        setOpen(true);
      }
      setLoading(false);
    }, 300);

    return () => clearTimeout(timeout);
  }, [query]);

  function handleSelect(result: SearchResult) {
    setOpen(false);
    setQuery("");
    if (result.result_type === "agence") {
      onOpenAgency(result.id);
    } else if (result.result_type === "reservation") {
      onNavigate("reservations");
    }
    // Pour un client, on n'a pas encore d'onglet ddi — le r&eacute;sultat
    // affiche d&eacute;j&agrave; ses coordonn&eacute;es dans la liste, donc pas de navigation.
  }

  const grouped: Record<SearchResult["result_type"], SearchResult[]> = {
    agence: results.filter((r) => r.result_type === "agence"),
    client: results.filter((r) => r.result_type === "client"),
    reservation: results.filter((r) => r.result_type === "reservation"),
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-xs">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (results.length > 0) setOpen(true);
          }}
          placeholder="Rechercher une agence, un client, une réservation..."
          className="w-full rounded-md border border-amber-500/20 bg-[#0A0C16] py-2 pl-9 pr-8 text-sm text-white placeholder-gray-500 outline-none focus:border-amber-500/50"
        />
        {query && (
          <button
            onClick={() => {
              setQuery("");
              setResults([]);
              setOpen(false);
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {open && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-96 overflow-y-auto rounded-lg border border-amber-500/20 bg-[#0A0C16] shadow-2xl">
          {loading && (
            <div className="p-4 text-center text-sm text-gray-500">Recherche...</div>
          )}
          {!loading && results.length === 0 && (
            <div className="p-4 text-center text-sm text-gray-500">Aucun résultat.</div>
          )}
          {!loading &&
            (["agence", "client", "reservation"] as const).map((type) =>
              grouped[type].length > 0 ? (
                <div key={type} className="border-b border-amber-500/10 last:border-b-0">
                  <div className="px-3 pt-2 text-xs font-semibold uppercase tracking-wide text-amber-400/70">
                    {TYPE_LABELS[type]}
                  </div>
                  {grouped[type].map((r) => {
                    const Icon = TYPE_ICONS[r.result_type];
                    return (
                      <button
                        key={`${r.result_type}-${r.id}`}
                        onClick={() => handleSelect(r)}
                        className="flex w-full items-start gap-2.5 px-3 py-2 text-left hover:bg-white/5"
                      >
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gray-500" />
                        <div className="min-w-0">
                          <div className="truncate text-sm text-white">{r.title}</div>
                          {r.subtitle && (
                            <div className="truncate text-xs text-gray-500">{r.subtitle}</div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : null
            )}
        </div>
      )}
    </div>
  );
}
