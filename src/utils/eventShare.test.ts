import { describe, expect, it } from 'vitest';
import { createWhatsAppMessage, createWhatsAppUrl } from './eventShare';

describe('event WhatsApp sharing', () => {
  const event = {
    title: 'Culto de Celebração',
    date: '2026-12-06',
    time: '09:00',
    location: 'Templo Principal',
  };

  it('creates the expected Portuguese invitation message', () => {
    expect(createWhatsAppMessage(event)).toBe(
      'Olá! Confira este evento:\n\n📅 Culto de Celebração\n📆 06/12/2026 às 09:00\n📍 Templo Principal\n\nVem com a gente! 🙏'
    );
  });

  it('encodes the full message in a WhatsApp web URL', () => {
    const url = createWhatsAppUrl(event);

    expect(url.startsWith('https://wa.me/?text=')).toBe(true);
    expect(decodeURIComponent(url.replace('https://wa.me/?text=', ''))).toBe(
      createWhatsAppMessage(event)
    );
  });
});
