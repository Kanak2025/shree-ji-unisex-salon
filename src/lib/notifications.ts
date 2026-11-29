export function formatIndianPhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildWhatsAppConfirmationLink(params: {
  salonWhatsappNumber: string;
  bookingCode: string;
  customerName: string;
  date: string;
  timeLabel: string;
  servicesText: string;
}): string | null {
  const cleanSalonPhone = formatIndianPhoneForWhatsApp(params.salonWhatsappNumber);
  if (!cleanSalonPhone || cleanSalonPhone.length < 10) return null;
  const msg = [
    `Hello Shree ji Unisex Salon,`,
    `I have booked an appointment.`,
    `Booking ID: ${params.bookingCode}`,
    `Name: ${params.customerName}`,
    `Services: ${params.servicesText}`,
    `Date & Time: ${params.date} at ${params.timeLabel} (IST)`,
  ].join('\n');
  return `https://wa.me/${cleanSalonPhone}?text=${encodeURIComponent(msg)}`;
}
