"use client";

import { useCallback, useEffect, useState, FormEvent } from "react";
import { supabase } from "@/lib/supabaseClient";

interface JobPosting {
  id: string;
  title: string;
  location: string | null;
  contract_type: string | null;
  description: string;
  status: "open" | "closed";
  created_at: string;
  applications_count: number;
}

interface JobApplication {
  id: string;
  job_posting_id: string;
  job_title: string;
  candidate_name: string;
  candidate_email: string;
  candidate_phone: string | null;
  message: string | null;
  cv_path: string;
  status: "nouveau" | "vu" | "contacte" | "refuse" | "embauche";
  created_at: string;
}

const APP_STATUS_LABEL: Record<string, string> = {
  nouveau: "Nouveau",
  vu: "Vu",
  contacte: "Contacté",
  refuse: "Refusé",
  embauche: "Embauché",
};

const APP_STATUS_COLOR: Record<string, string> = {
  nouveau: "bg-amber-500/20 text-amber-300",
  vu: "bg-blue-500/20 text-blue-300",
  contacte: "bg-purple-500/20 text-purple-300",
  refuse: "bg-red-500/20 text-red-300",
  embauche: "bg-green-500/20 text-green-300",
};

export function AdminCareersTab() {
  const [view, setView] = useState<"postes" | "candidatures">("postes");
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState<JobPosting | null>(null);
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [contractType, setContractType] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [jobsRes, appsRes] = await Promise.all([
      supabase.rpc("admin_list_job_postings"),
      supabase.rpc("admin_list_job_applications"),
    ]);
    if (jobsRes.error) {
      setError(jobsRes.error.message);
    } else if (appsRes.error) {
      setError(appsRes.error.message);
    } else {
      setJobs((jobsRes.data as JobPosting[]) ?? []);
      setApplications((appsRes.data as JobApplication[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function openNewForm() {
    setEditingJob(null);
    setTitle("");
    setLocation("");
    setContractType("");
    setDescription("");
    setFormError("");
    setShowForm(true);
  }

  function openEditForm(job: JobPosting) {
    setEditingJob(job);
    setTitle(job.title);
    setLocation(job.location ?? "");
    setContractType(job.contract_type ?? "");
    setDescription(job.description);
    setFormError("");
    setShowForm(true);
  }

  async function handleSubmitJob(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setFormError("Le titre et la description sont obligatoires.");
      return;
    }
    setSubmitting(true);
    setFormError("");

    const { error } = editingJob
      ? await supabase.rpc("admin_update_job_posting", {
          p_job_id: editingJob.id,
          p_title: title.trim(),
          p_location: location.trim() || null,
          p_contract_type: contractType.trim() || null,
          p_description: description.trim(),
          p_status: editingJob.status,
        })
      : await supabase.rpc("admin_create_job_posting", {
          p_title: title.trim(),
          p_location: location.trim() || null,
          p_contract_type: contractType.trim() || null,
          p_description: description.trim(),
        });

    setSubmitting(false);
    if (error) {
      setFormError(error.message);
      return;
    }
    setShowForm(false);
    loadData();
  }

  async function handleToggleStatus(job: JobPosting) {
    setBusy(job.id);
    const { error } = await supabase.rpc("admin_update_job_posting", {
      p_job_id: job.id,
      p_title: job.title,
      p_location: job.location,
      p_contract_type: job.contract_type,
      p_description: job.description,
      p_status: job.status === "open" ? "closed" : "open",
    });
    setBusy(null);
    if (error) {
      alert("Erreur : " + error.message);
      return;
    }
    loadData();
  }

  async function handleDeleteJob(job: JobPosting) {
    if (!window.confirm(`Supprimer définitivement le poste "${job.title}" ?`)) return;
    setBusy(job.id);
    const { error } = await supabase.rpc("admin_delete_job_posting", { p_job_id: job.id });
    setBusy(null);
    if (error) {
      alert("Erreur : " + error.message);
      return;
    }
    loadData();
  }

  async function handleViewCv(path: string) {
    const { data, error } = await supabase.storage
      .from("job-applications")
      .createSignedUrl(path, 300);
    if (error || !data) {
      alert("Impossible d'ouvrir ce CV.");
      return;
    }
    window.open(data.signedUrl, "_blank");
  }

  async function handleAppStatus(app: JobApplication, status: string) {
    setBusy(app.id);
    const { error } = await supabase.rpc("admin_update_application_status", {
      p_application_id: app.id,
      p_status: status,
    });
    setBusy(null);
    if (error) {
      alert("Erreur : " + error.message);
      return;
    }
    loadData();
  }

  if (loading) {
    return <div className="p-8 text-gray-500">Chargement...</div>;
  }

  if (error) {
    return (
      <div className="p-8 text-red-400">
        Erreur : {error}
        <br />
        <span className="text-sm text-gray-500">
          Vérifiez que les tables job_postings / job_applications et les fonctions admin_*
          existent bien dans Supabase.
        </span>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex gap-2 text-sm">
        <button
          onClick={() => setView("postes")}
          className={`rounded-full px-3 py-1 ${view === "postes" ? "bg-amber-600 text-white" : "bg-white/10 text-gray-400"}`}
        >
          Postes ({jobs.length})
        </button>
        <button
          onClick={() => setView("candidatures")}
          className={`rounded-full px-3 py-1 ${view === "candidatures" ? "bg-amber-600 text-white" : "bg-white/10 text-gray-400"}`}
        >
          Candidatures ({applications.length})
        </button>
      </div>

      {view === "postes" && (
        <div>
          <div className="mb-4 flex justify-end">
            <button
              onClick={openNewForm}
              className="rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 px-4 py-2 text-sm font-semibold text-black hover:from-amber-500 hover:to-amber-400"
            >
              + Nouveau poste
            </button>
          </div>

          {showForm && (
            <form
              onSubmit={handleSubmitJob}
              className="mb-6 space-y-3 rounded-lg border border-amber-500/20 bg-[#0A0C16] p-4"
            >
              <h4 className="text-sm font-semibold text-amber-300">
                {editingJob ? "Modifier le poste" : "Nouveau poste"}
              </h4>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Titre du poste"
                  className="rounded-lg border border-gray-700 bg-gray-800/50 px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
                />
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Ville / lieu (optionnel)"
                  className="rounded-lg border border-gray-700 bg-gray-800/50 px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
                />
                <input
                  value={contractType}
                  onChange={(e) => setContractType(e.target.value)}
                  placeholder="Type de contrat (CDI, stage...)"
                  className="rounded-lg border border-gray-700 bg-gray-800/50 px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none md:col-span-2"
                />
              </div>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description du poste"
                rows={5}
                className="w-full rounded-lg border border-gray-700 bg-gray-800/50 px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
              />
              {formError && <p className="text-sm text-red-400">{formError}</p>}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-500 disabled:opacity-50"
                >
                  {submitting ? "Enregistrement..." : "Enregistrer"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-300 hover:bg-white/5"
                >
                  Annuler
                </button>
              </div>
            </form>
          )}

          {jobs.length === 0 ? (
            <div className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-6 text-center text-gray-500">
              Aucun poste créé pour le moment.
            </div>
          ) : (
            <div className="space-y-2">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/10 bg-[#0A0C16] p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-white">{job.title}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${
                          job.status === "open"
                            ? "bg-green-500/20 text-green-300"
                            : "bg-gray-500/20 text-gray-400"
                        }`}
                      >
                        {job.status === "open" ? "Ouvert" : "Fermé"}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400">
                      {[job.contract_type, job.location].filter(Boolean).join(" · ")}
                      {job.applications_count > 0
                        ? ` · ${job.applications_count} candidature${job.applications_count > 1 ? "s" : ""}`
                        : ""}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditForm(job)}
                      className="rounded border border-gray-600 px-2 py-1 text-xs text-gray-300 hover:bg-white/5"
                    >
                      Modifier
                    </button>
                    <button
                      onClick={() => handleToggleStatus(job)}
                      disabled={busy === job.id}
                      className="rounded border border-amber-600 px-2 py-1 text-xs text-amber-300 hover:bg-amber-500/10 disabled:opacity-40"
                    >
                      {job.status === "open" ? "Fermer" : "Rouvrir"}
                    </button>
                    <button
                      onClick={() => handleDeleteJob(job)}
                      disabled={busy === job.id}
                      className="rounded border border-red-600 px-2 py-1 text-xs text-red-300 hover:bg-red-500/10 disabled:opacity-40"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {view === "candidatures" && (
        <div>
          {applications.length === 0 ? (
            <div className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-6 text-center text-gray-500">
              Aucune candidature reçue pour le moment.
            </div>
          ) : (
            <div className="space-y-3">
              {applications.map((app) => (
                <div key={app.id} className="rounded-lg border border-amber-500/10 bg-[#0A0C16] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-white">{app.candidate_name}</p>
                        <span className={`rounded-full px-2 py-0.5 text-xs ${APP_STATUS_COLOR[app.status]}`}>
                          {APP_STATUS_LABEL[app.status]}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400">
                        Pour : {app.job_title} &middot; {app.candidate_email}
                        {app.candidate_phone ? ` · ${app.candidate_phone}` : ""}
                      </p>
                      {app.message && (
                        <p className="mt-2 text-sm text-gray-300">{app.message}</p>
                      )}
                      <p className="mt-2 text-xs text-gray-500">
                        {new Date(app.created_at).toLocaleDateString("fr-FR")}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <button
                        onClick={() => handleViewCv(app.cv_path)}
                        className="rounded border border-amber-600 px-2 py-1 text-xs text-amber-300 hover:bg-amber-500/10"
                      >
                        Voir le CV
                      </button>
                      <select
                        value={app.status}
                        onChange={(e) => handleAppStatus(app, e.target.value)}
                        disabled={busy === app.id}
                        className="rounded border border-gray-700 bg-gray-800/50 px-2 py-1 text-xs text-white disabled:opacity-40"
                      >
                        {Object.entries(APP_STATUS_LABEL).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
