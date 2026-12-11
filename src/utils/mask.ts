/**
 * Formata um número de telefone brasileiro enquanto o usuário digita:
 * (xx) xxxxx-xxxx (celular) ou (xx) xxxx-xxxx (fixo).
 * Entrada não numérica é ignorada; máximo de 11 dígitos (DDD + número).
 */
export function formatPhoneBR(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);

  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}
