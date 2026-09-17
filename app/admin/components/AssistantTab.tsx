'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function AssistantTab() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        "Bonjour ! J'ai acc&egrave;s aux tickets SAV, aux r&eacute;servations, aux agences (statuts, finances), aux documents en attente de v&eacute;rification et aux signalements liste noire. Posez-moi une question, je vous aide &agrave; d&eacute;cider et &agrave; r&eacute;pondre.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend() {
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setLoading(true);
    setError('');

    const {
      data: { session },
    } = await supabase.auth.getSession();

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage.content,
          history: messages.map((m) => ({ role: m.role, content: m.content })),
          accessToken: session?.access_token,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Une erreur est survenue.');
        setLoading(false);
        return;
      }

      setMessages([...newMessages, { role: 'assistant', content: data.reply }]);
    } catch {
      setError('Impossible de contacter l\u2019assistant. Merci de r\u00e9essayer.');
    }

    setLoading(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="flex h-[70vh] flex-col rounded-lg border border-amber-500/10 bg-[#0A0C16]">
      <div className="flex items-center gap-2 border-b border-amber-500/10 px-5 py-3">
        <Sparkles size={18} className="text-amber-600" />
        <h3 className="font-semibold text-white">Assistant IA</h3>
        <span className="ml-auto text-xs text-gray-500">
          Conseille seulement &mdash; n'agit jamais tout seul
        </span>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm ${
                m.role === 'user'
                  ? 'bg-amber-600 text-white'
                  : 'bg-white/10 text-white'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-3 text-sm text-gray-500">
              <Loader2 size={16} className="animate-spin" />
              R&eacute;flexion...
            </div>
          </div>
        )}
        {error && <p className="text-sm text-red-400">{error}</p>}
        <div ref={bottomRef} />
      </div>

      <div className="flex items-end gap-2 border-t border-amber-500/10 p-4">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ex : R&eacute;sume-moi les tickets ouverts, ou aide-moi &agrave; r&eacute;pondre au dernier..."
          rows={2}
          className="flex-1 resize-none rounded-lg border border-amber-500/20 px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className="rounded-lg bg-amber-600 p-2.5 text-white hover:bg-amber-500 disabled:opacity-40 transition"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
