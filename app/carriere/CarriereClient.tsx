'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

type JobPosting = {
  id: string;
  title: string;
  location: string | null;
  contract_type: string | null;
  description: string;
  created_at: string;
};

export default function CarriereClient() {
  const router = useRouter();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [openJobId, setOpenJobId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('job_postings')
        .select('id, title, location, contract_type, description, created_at')
        .eq('status', 'open')
        .order('created_at', { ascending: false });
      setJobs((data as JobPosting[]) ?? []);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push('/')}
            className="text-2xl font-light text-amber-500 hover:text-amber-400 transition"
          >
            Twiza Mobility
          </button>
          <button
            onClick={() => router.push('/')}
            className="text-gray-400 hover:text-amber-500 transition"
          >
            Accueil
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-light mb-3">Rejoignez le r&eacute;seau Twiza</h1>
        <p className="text-gray-400 mb-12 max-w-2xl">
          Nous construisons la premi&egrave;re plateforme de location de v&eacute;hicules du Maroc
          qui connecte des agences ind&eacute;pendantes plut&ocirc;t que de les concurrencer.
          D&eacute;couvrez nos postes ouverts.
        </p>

        {loading && <p className="text-gray-400">Chargement...</p>}

        {!loading && jobs.length === 0 && (
          <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-xl p-12 text-center">
            <p className="text-gray-400">Aucun poste ouvert pour le moment.</p>
          </div>
        )}

        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setOpenJobId(openJobId === job.id ? null : job.id)}
                className="w-full text-left p-6 flex items-center justify-between gap-4"
              >
                <div>
                  <h2 className="text-xl font-semibold text-white">{job.title}</h2>
                  <p className="text-sm text-gray-400 mt-1">
                    {[job.contract_type, job.location].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <span className="shrink-0 text-amber-500 text-sm font-medium">
                  {openJobId === job.id ? 'Fermer' : 'Voir le poste'}
                </span>
              </button>

              {openJobId === job.id && (
                <div className="px-6 pb-6 border-t border-amber-500/10 pt-4">
                  <p className="text-gray-300 whitespace-pre-line mb-6">{job.description}</p>
                  <ApplicationForm jobId={job.id} jobTitle={job.title} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ApplicationForm({ jobId, jobTitle }: { jobId: string; jobTitle: string }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !cvFile) {
      setError('Merci de remplir votre nom, votre email, et de joindre un CV.');
      return;
    }

    setSubmitting(true);

    const path = `${jobId}/${Date.now()}-${cvFile.name}`;
    const { error: uploadError } = await supabase.storage
      .from('job-applications')
      .upload(path, cvFile);

    if (uploadError) {
      setSubmitting(false);
      setError("Échec de l'envoi du CV. Merci de réessayer.");
      return;
    }

    const { error: insertError } = await supabase.from('job_applications').insert({
      job_posting_id: jobId,
      candidate_name: name.trim(),
      candidate_email: email.trim(),
      candidate_phone: phone.trim() || null,
      message: message.trim() || null,
      cv_path: path,
    });

    setSubmitting(false);

    if (insertError) {
      setError("Échec de l'envoi de la candidature. Merci de réessayer.");
      return;
    }

    setSuccess(true);
  }

  if (success) {
    return (
      <div className="rounded-lg border border-green-600/40 bg-green-500/10 p-4 text-green-300 text-sm">
        Candidature envoy&eacute;e pour le poste &laquo; {jobTitle} &raquo;. Nous reviendrons vers vous rapidement.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-amber-500 mb-2">Nom complet</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
          />
        </div>
        <div>
          <label className="block text-sm text-amber-500 mb-2">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
          />
        </div>
        <div>
          <label className="block text-sm text-amber-500 mb-2">T&eacute;l&eacute;phone (optionnel)</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
          />
        </div>
        <div>
          <label className="block text-sm text-amber-500 mb-2">CV (PDF)</label>
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={(e) => setCvFile(e.target.files?.[0] ?? null)}
            className="w-full text-sm text-gray-300 file:mr-4 file:rounded-lg file:border-0 file:bg-amber-600 file:px-4 file:py-2 file:text-black file:font-medium"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm text-amber-500 mb-2">Message (optionnel)</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
        />
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold px-6 py-3 rounded-lg transition disabled:opacity-50"
      >
        {submitting ? 'Envoi...' : 'Envoyer ma candidature'}
      </button>
    </form>
  );
}
