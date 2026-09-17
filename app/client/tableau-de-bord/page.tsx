'use client';

import { Search, MapPin, Calendar, X, Heart, Gift, User } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import LanguageSwitcher from '@/components/LanguageSwitcher';

interface Booking {
  id: string;
  agency_name: string;
  start_date: string;
  end_date: string;
  total_price: number;
  status: string;
}

export default function ClientDashboard() {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const [clientName, setClientName] = useState('');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const [ticketBookingId, setTicketBookingId] = useState<string | null>(null);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketSubmitting, setTicketSubmitting] = useState(false);
  const [ticketReference, setTicketReference] = useState<string | null>(null);
  const [error, setError] = useState('');

  const STATUS_LABEL: Record<string, string> = {
    pending: t('status_pending'),
    confirmed: t('status_confirmed'),
    cancelled: t('status_cancelled'),
  };

  const loadData = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push('/client/connexion');
      return;
    }

    const { data: clientData } = await supabase
      .from('clients')
      .select('name')
      .eq('id', user.id)
      .maybeSingle();
    if (clientData) {
      setClientName(clientData.name);
    }

    const { data: bookingData } = await supabase.rpc('my_bookings');
    setBookings((bookingData as Booking[]) ?? []);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/client/connexion');
  }

  async function handleSubmitTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMessage.trim()) {
      setError(t('ticket_fill_all_fields'));
      return;
    }
    setTicketSubmitting(true);
    setError('');

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: refData } = await supabase.rpc('generate_ticket_reference');
    const reference = (refData as string) ?? `TWZ-${Date.now()}`;

    const { error: insertError } = await supabase.from('support_tickets').insert({
      reference,
      source: 'client',
      client_id: user?.id ?? null,
      booking_id: ticketBookingId,
      contact_name: clientName || 'Client',
      contact_email: user?.email ?? null,
      subject: ticketSubject.trim(),
      message: ticketMessage.trim(),
    });

    setTicketSubmitting(false);

    if (insertError) {
      setError(t('ticket_send_error'));
      return;
    }

    setTicketReference(reference);
    setTicketBookingId(null);
    setTicketSubject('');
    setTicketMessage('');
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <p className="text-gray-400">{t('dash_loading')}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <nav className="border-b border-amber-500/10 py-6 px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="text-2xl font-light text-amber-500">Twiza Mobility</div>
          <div className="flex items-center space-x-6">
            <LanguageSwitcher />
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 text-gray-400 hover:text-amber-500 transition"
            >
              <span>{t('dash_logout')}</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-gradient-to-r from-amber-500 to-amber-400 rounded-2xl p-8 mb-12">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-light text-black mb-2">
                  {t('dash_welcome')}{clientName ? `, ${clientName}` : ''}
                </h1>
                <p className="text-black/70">{t('dash_bookings_subtitle')}</p>
              </div>
              <button
                onClick={() => router.push('/recherche')}
                className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-black hover:bg-gray-100 transition"
              >
                <Search size={24} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-12">
            <button
              onClick={() => router.push('/recherche')}
              className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6 hover:border-amber-500/50 transition text-center hover:bg-gray-900/80"
            >
              <Search className="mx-auto mb-2 text-amber-500" size={24} />
              <div className="font-light">{t('dash_new_search')}</div>
            </button>

            <button
              onClick={() => router.push('/client/favoris')}
              className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6 hover:border-amber-500/50 transition text-center hover:bg-gray-900/80"
            >
              <Heart className="mx-auto mb-2 text-amber-500" size={24} />
              <div className="font-light">{t('dash_my_favorites')}</div>
            </button>

            <button
              onClick={() => router.push('/client/points')}
              className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6 hover:border-amber-500/50 transition text-center hover:bg-gray-900/80"
            >
              <Gift className="mx-auto mb-2 text-amber-500" size={24} />
              <div className="font-light">{t('dash_points')}</div>
            </button>

            <button
              onClick={() => router.push('/client/mon-compte')}
              className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/20 rounded-xl p-6 hover:border-amber-500/50 transition text-center hover:bg-gray-900/80"
            >
              <User className="mx-auto mb-2 text-amber-500" size={24} />
              <div className="font-light">{t('dash_my_account')}</div>
            </button>
          </div>

          <div>
            <h2 className="text-2xl font-light mb-6">{t('dash_my_bookings')}</h2>

            {bookings.length === 0 ? (
              <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-xl p-12 text-center">
                <p className="text-gray-400 mb-4">{t('dash_no_bookings_title')}</p>
                <button
                  onClick={() => router.push('/recherche')}
                  className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold px-6 py-3 rounded-lg transition"
                >
                  {t('dash_compare_offers')}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/10 rounded-xl p-6 hover:border-amber-500/30 transition"
                  >
                    <div className="grid grid-cols-4 gap-4 items-center mb-4">
                      <div>
                        <div className="text-xs text-gray-500 mb-1">{t('dash_agency_label')}</div>
                        <div className="flex items-center space-x-2">
                          <MapPin size={16} className="text-amber-500" />
                          <span>{b.agency_name}</span>
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">{t('dash_dates_label')}</div>
                        <div className="flex items-center space-x-1">
                          <Calendar size={14} className="text-amber-500" />
                          <span>
                            {b.start_date} &rarr; {b.end_date}
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">{t('dash_price_label')}</div>
                        <span className="text-amber-500 font-semibold">
                          {Number(b.total_price).toLocaleString(lang === 'ar' ? 'ar-MA' : lang === 'en' ? 'en-US' : 'fr-FR')} MAD
                        </span>
                      </div>
                      <div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-light ${
                            b.status === 'confirmed'
                              ? 'bg-green-500/20 text-green-400'
                              : b.status === 'cancelled'
                              ? 'bg-red-500/20 text-red-400'
                              : 'bg-amber-500/20 text-amber-400'
                          }`}
                        >
                          {STATUS_LABEL[b.status] ?? b.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setTicketBookingId(b.id)}
                        className="text-amber-500 hover:text-amber-400 text-sm font-light"
                      >
                        {t('dash_report_problem')}
                      </button>
                      {b.status === 'confirmed' && (
                        <button
                          onClick={() => router.push(`/avis/${b.id}`)}
                          className="text-amber-500 hover:text-amber-400 text-sm font-light"
                        >
                          {t('dash_leave_review')}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {ticketBookingId && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-amber-500/20 rounded-2xl max-w-lg w-full">
            <div className="flex items-center justify-between p-6 border-b border-amber-500/10">
              <h2 className="text-xl font-light text-amber-500">{t('ticket_contact_support')}</h2>
              <button
                onClick={() => setTicketBookingId(null)}
                className="text-gray-400 hover:text-white transition"
              >
                <X size={22} />
              </button>
            </div>
            <form onSubmit={handleSubmitTicket} className="p-6 space-y-4">
              <input
                type="text"
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                placeholder={t('ticket_subject_placeholder')}
                className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
              />
              <textarea
                value={ticketMessage}
                onChange={(e) => setTicketMessage(e.target.value)}
                placeholder={t('ticket_message_placeholder')}
                rows={4}
                className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition"
              />
              {error && <p className="text-red-400 text-sm">{error}</p>}
              <button
                type="submit"
                disabled={ticketSubmitting}
                className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-semibold py-3 rounded-lg transition disabled:opacity-50"
              >
                {ticketSubmitting ? t('ticket_sending') : t('ticket_send_button')}
              </button>
            </form>
          </div>
        </div>
      )}

      {ticketReference && !ticketBookingId && (
        <div className="fixed bottom-6 right-6 bg-gradient-to-br from-gray-900 to-gray-950 border border-amber-500/30 rounded-xl p-5 max-w-sm z-50">
          <p className="text-white text-sm mb-2">{t('ticket_received_message')}</p>
          <p className="text-amber-500 text-sm font-semibold">{t('ticket_ref_label')} : {ticketReference}</p>
        </div>
      )}
    </div>
  );
}