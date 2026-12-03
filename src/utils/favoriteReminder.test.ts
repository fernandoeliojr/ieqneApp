import { describe, expect, it } from 'vitest';
import { createFavoriteReminderMessage } from './favoriteReminder';

describe('createFavoriteReminderMessage', () => {
  it('creates the confirmation message with the event title', () => {
    expect(createFavoriteReminderMessage('Culto de Celebração')).toBe(
      '✅ Lembrete ativado para Culto de Celebração'
    );
  });

  it('preserves accented and punctuation characters in the title', () => {
    expect(createFavoriteReminderMessage('Reunião das Mulheres — 3ª edição')).toBe(
      '✅ Lembrete ativado para Reunião das Mulheres — 3ª edição'
    );
  });
});
