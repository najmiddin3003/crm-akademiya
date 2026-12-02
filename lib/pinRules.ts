// ILOVA QULFI (PIN) qoidalari — server (lib/sessionPin.ts, /api/auth/pin) va mijoz (PIN o'rnatish oynasi)
// uchun umumiy, toza funksiyalar (bazaga, bcrypt'ga tegmaydi).

export const PIN_LENGTH = 4;

export function isPinFormat(pin: unknown): pin is string {
  return typeof pin === "string" && /^\d{4}$/.test(pin);
}

/** 0000, 1111 … hamda 0123, 1234 … 9876 kabi ketma-ketliklar — birinchi taxmin qilinadiganlar. */
export function isTrivialPin(pin: string): boolean {
  if (/^(\d)\1+$/.test(pin)) return true;
  const d = [...pin].map(Number);
  const step = d[1] - d[0];
  return Math.abs(step) === 1 && d.every((x, i) => i === 0 || x - d[i - 1] === step);
}
