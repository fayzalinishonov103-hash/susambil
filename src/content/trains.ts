import type { CityId } from './cities.ts';

/** Direct trains that run every day, by published timetable. Checked on 24 December 2026; the railway changes it a few times a year. Fergana means Margilan station. */
type Train = 'fast' | 'manguberdi' | 'sharq' | 'valley' | 'night';
export const TRAIN_NAME: Record<Exclude<Train, 'night'>, string> = { fast: 'Afrosiyob', manguberdi: 'Jaloliddin Manguberdi', sharq: 'Sharq', valley: 'O‘zbekiston' };
export const TRAINS: Partial<Record<`${CityId}-${CityId}`, [string, string, Train][]>> = {
  'tashkent-samarkand': [['06:30', '08:48', 'fast'], ['07:00', '09:13', 'manguberdi'], ['07:21', '09:51', 'fast'], ['08:04', '10:22', 'fast'], ['08:29', '10:53', 'fast'], ['08:40', '12:05', 'sharq'], ['19:41', '22:10', 'fast'], ['20:13', '23:45', 'sharq']],
  'samarkand-tashkent': [['05:08', '07:35', 'fast'], ['08:07', '12:14', 'sharq'], ['13:01', '15:22', 'manguberdi'], ['16:51', '19:17', 'fast'], ['17:35', '20:08', 'fast'], ['18:10', '20:31', 'fast'], ['18:50', '21:10', 'fast'], ['19:35', '23:48', 'sharq']],
  'samarkand-bukhara': [['09:23', '10:54', 'manguberdi'], ['10:32', '12:21', 'fast'], ['11:03', '12:46', 'fast'], ['12:15', '14:38', 'sharq'], ['22:20', '00:03', 'fast']],
  'bukhara-samarkand': [['05:15', '07:39', 'sharq'], ['10:57', '12:41', 'manguberdi'], ['14:58', '16:41', 'fast'], ['16:11', '18:00', 'fast'], ['16:46', '19:10', 'sharq']],
  'tashkent-bukhara': [['07:00', '10:54', 'manguberdi'], ['08:04', '12:21', 'fast'], ['08:29', '12:46', 'fast'], ['08:40', '14:38', 'sharq'], ['19:41', '00:03', 'fast']],
  'bukhara-tashkent': [['05:15', '12:14', 'sharq'], ['10:57', '15:22', 'manguberdi'], ['14:58', '19:17', 'fast'], ['16:11', '20:31', 'fast'], ['16:46', '23:48', 'sharq']],
  'tashkent-khiva': [['07:00', '14:42', 'manguberdi'], ['22:48', '12:47', 'night']],
  'khiva-tashkent': [['07:10', '15:22', 'manguberdi']],
  'samarkand-khiva': [['02:59', '12:47', 'night'], ['09:23', '14:42', 'manguberdi']],
  'khiva-samarkand': [['07:10', '12:41', 'manguberdi']],
  'bukhara-khiva': [['07:12', '12:47', 'night'], ['11:14', '14:42', 'manguberdi']],
  'khiva-bukhara': [['07:10', '10:38', 'manguberdi']],
  'tashkent-fergana': [['08:10', '13:20', 'valley'], ['09:20', '13:00', 'valley']],
  'fergana-tashkent': [['16:03', '21:17', 'valley'], ['16:13', '19:53', 'valley']],
};
/** Minutes on the way; a train that arrives "earlier" than it left gets in the next day. */
export const minutes = (from: string, to: string) => { const m = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3)); return (m(to) - m(from) + 1440) % 1440; };
