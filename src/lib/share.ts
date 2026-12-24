import { useStore } from './store.tsx';

/** Opens the phone's share sheet, or copies the link on a computer. */
export function useShare() {
  const { t, say, to } = useStore();
  return async (path: string, title: string) => {
    const url = import.meta.env.VITE_ROUTER === 'hash' ? `${location.href.split('#')[0]}#${to(path)}` : location.origin + to(path);
    if (matchMedia('(pointer: coarse)').matches && navigator.share) return void navigator.share({ title: `SUSAMBIL: ${title}`, url }).catch(() => {});
    try { await navigator.clipboard.writeText(url); say(t('Havola nusxalandi', 'Ссылка скопирована', 'Link copied')); } catch { say(t('Havolani nusxalab bo‘lmadi', 'Не удалось скопировать ссылку', 'Could not copy the link')); }
  };
}
