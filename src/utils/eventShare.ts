export type ShareableEvent = {
  title: string;
  date: string;
  time: string;
  location: string;
};

function formatDate(date: string) {
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}

export function createWhatsAppMessage(event: ShareableEvent) {
  return `Olá! Confira este evento:\n\n📅 ${event.title}\n📆 ${formatDate(event.date)} às ${event.time}\n📍 ${event.location}\n\nVem com a gente! 🙏`;
}

export function createWhatsAppUrl(event: ShareableEvent) {
  return `https://wa.me/?text=${encodeURIComponent(createWhatsAppMessage(event))}`;
}
