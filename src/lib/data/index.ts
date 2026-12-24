import type { Api } from './types.ts';
import { demoApi } from './demo.ts';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const isDemo = !(url && key);

let api: Promise<Api> | undefined;
/** The Supabase client is only downloaded when the site is connected to a project. */
export const getApi = () => (api ??= isDemo ? Promise.resolve(demoApi()) : import('./supabase.ts').then((m) => m.supabaseApi(url!, key!)));
