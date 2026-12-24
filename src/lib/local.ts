/** Small things this browser remembers for the visitor. Nothing here is sent anywhere. */
const read = <V,>(key: string, fallback: V): V => { try { return JSON.parse(localStorage.getItem(`susambil.${key}`) ?? 'null') ?? fallback; } catch { return fallback; } };
const write = (key: string, value: unknown) => { try { localStorage.setItem(`susambil.${key}`, JSON.stringify(value)); } catch { /* storage is off */ } };

export const recent = () => read<string[]>('recent', []);
export const visited = (id: string) => write('recent', [id, ...recent().filter((x) => x !== id)].slice(0, 8));

export interface PrepState { date: string; done: string[] }
export const prepState = () => read<PrepState>('prep', { date: '', done: [] });
export const savePrep = (s: PrepState) => write('prep', s);
