import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, MessageCircle } from 'lucide-react';
import { Appointment } from '../types/salon';
import { formatTime12h } from '../lib/time-ist';

interface ConfirmationPayload {
  appointment: Appointment;
  settings: {
    salonName: string;
    addressLine: string;
    phone: string;
    whatsappNumber: string;
  };
}

export const BookingConfirmationPage: React.FC = () => {
  const { bookingCode } = useParams<{ bookingCode: string }>();
  const location = useLocation();
  const stateObj = location.state as {
    appointment?: Appointment;
    notifications?: {
      whatsapp?: { clickToChatUrl?: string | null };
    };
  } | null;
  const stateNotifications = stateObj?.notifications;
  const stateAppointment = stateObj?.appointment;

  const [payload, setPayload] = useState<ConfirmationPayload | null>(() =>
    stateAppointment
      ? {
          appointment: stateAppointment,
          settings: {
            salonName: 'Shree ji Unisex Salon',
            addressLine: 'Indore, Madhya Pradesh, India',
            phone: '',
            whatsappNumber: '6263622745',
          },
        }
      : null
  );
  const [loading, setLoading] = useState(!stateAppointment);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookingCode) return;
    fetch(`/api/appointments/${bookingCode}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Booking not found.');
        return res.json();
      })
      .then((json) => setPayload(json))
      .catch((err) => {
        if (!stateAppointment) {
          setError(err instanceof Error ? err.message : 'Unable to load booking.');
        }
      })
      .finally(() => setLoading(false));
  }, [bookingCode, stateAppointment]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24">
        <div className="h-72 rounded-xl bg-[#F5EFE4] animate-pulse" />
      </div>
    );
  }

  if (error || !payload) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-4xl text-[#110F0E]">Booking Not Found</h1>
        <p className="text-sm text-[#4A433C] mt-2">{error}</p>
        <Link
          to="/book"
          className="mt-6 inline-flex items-center px-6 py-3 rounded-lg bg-[#110F0E] text-[#FAF7F2] text-sm font-semibold"
        >
          Book an Appointment
        </Link>
      </div>
    );
  }

  const { appointment, settings } = payload;
  const whatsappClean = (settings.whatsappNumber || '6263622745').replace(/\D/g, '');
  const fallbackWaLink =
    whatsappClean.length >= 10
      ? `https://wa.me/${whatsappClean.length === 10 ? `91${whatsappClean}` : whatsappClean}?text=${encodeURIComponent(
          `Hello ${settings.salonName},\nI have booked an appointment.\nBooking ID: ${appointment.bookingCode}\nName: ${appointment.customerName}\nDate & Time: ${appointment.appointmentDate} at ${formatTime12h(appointment.startTime)} (IST)${
            appointment.items?.length
              ? `\nServices: ${appointment.items.map((i) => i.serviceName).join(', ')}`
              : ''
          }`
        )}`
      : null;

  const waHref = stateNotifications?.whatsapp?.clickToChatUrl || fallbackWaLink;
  const [autoRedirectCancelled, setAutoRedirectCancelled] = useState(false);

  useEffect(() => {
    if (!waHref || autoRedirectCancelled) return;
    // Only auto-redirect when opened directly (not inside an embedded preview iframe)
    if (typeof window !== 'undefined' && window.top === window.self) {
      const timer = window.setTimeout(() => {
        window.location.href = waHref;
      }, 2200);
      return () => window.clearTimeout(timer);
    }
  }, [waHref, autoRedirectCancelled]);

  return (
    <div className="py-10 sm:py-14 lg:py-24 bg-[#FAF7F2] min-h-[75vh]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-xl border border-[#C49A45]/25 shadow-sm p-6 sm:p-10 space-y-8">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-[#F5EFE4] border border-[#C49A45]/30 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6 text-[#A87C2D]" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A87C2D]">
                Appointment Booked
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#110F0E] mt-1">
                Thank you, {appointment.customerName}
              </h1>
              <p className="text-sm text-[#4A433C] mt-1">
                Your appointment at {settings.salonName}, Indore is recorded with status{' '}
                <strong className="text-[#110F0E]">{appointment.status}</strong>.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#110F0E] border border-[#D4AF63]/30 text-[#FAF7F2] flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#E2C27D]">Unique Booking ID</p>
              <p className="font-mono text-xl sm:text-2xl font-medium tracking-wide mt-0.5 tabular-nums">
                {appointment.bookingCode}
              </p>
            </div>
            <div className="text-left sm:text-right text-xs text-white/85 tabular-nums space-y-1">
              <p className="flex items-center sm:justify-end gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#E2C27D]" />
                {appointment.appointmentDate}
              </p>
              <p className="flex items-center sm:justify-end gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#E2C27D]" />
                {formatTime12h(appointment.startTime)} – {formatTime12h(appointment.endTime)} IST
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#110F0E]">
              Selected Services & Details
            </h2>
            <div className="divide-y divide-[#1C1917]/10 border-y border-[#1C1917]/10">
              {appointment.items?.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <p className="font-medium text-[#1C1917]">{item.serviceName}</p>
                    <p className="text-xs text-[#4A433C] tabular-nums">
                      {item.durationSnapshot} mins
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#110F0E] tabular-nums shrink-0">
                    {item.priceSnapshot > 0 ? `₹${item.priceSnapshot}` : 'Consultation'}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#4A433C] pt-2 tabular-nums">
              <div>
                <p className="font-semibold text-[#1C1917]">Guest Mobile</p>
                <p className="mt-0.5">{appointment.customerPhone}</p>
              </div>
              {appointment.staff && (
                <div>
                  <p className="font-semibold text-[#1C1917]">Preferred Stylist</p>
                  <p className="mt-0.5">{appointment.staff.name}</p>
                </div>
              )}
              <div>
                <p className="font-semibold text-[#1C1917]">Salon Address</p>
                <p className="mt-0.5">{settings.addressLine}</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#1C1917]/10 flex flex-wrap items-center gap-3">
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setAutoRedirectCancelled(true)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#25D366] text-[#0F0E0D] text-xs font-bold hover:bg-[#20bd5a] transition-colors shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                Send Details on WhatsApp (+91 {whatsappClean})
              </a>
            )}
            <Link
              to="/book"
              onClick={() => setAutoRedirectCancelled(true)}
              className="px-5 py-3 rounded-lg border border-[#C49A45]/45 text-xs font-semibold text-[#110F0E] hover:bg-[#F5EFE4] transition-colors"
            >
              Book Another or Reschedule
            </Link>
            <Link
              to="/"
              onClick={() => setAutoRedirectCancelled(true)}
              className="px-5 py-3 text-xs font-semibold text-[#4A433C] hover:text-[#110F0E]"
            >
              Return Home
            </Link>
          </div>
          {waHref && typeof window !== 'undefined' && window.top === window.self && !autoRedirectCancelled && (
            <p className="text-xs text-[#4A433C]">
              Redirecting to WhatsApp (+91 {whatsappClean})...{' '}
              <button
                type="button"
                onClick={() => setAutoRedirectCancelled(true)}
                className="underline font-medium text-[#110F0E]"
              >
                Stay on this page
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
