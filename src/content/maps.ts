import type { CityId } from './cities.ts';

/** What to ask the map for, in the order of each city's sights. Null: there is no one point to show. */
const PLACE: Record<CityId, (string | null)[]> = {
  tashkent: ['Chorsu Bazaar, Tashkent', 'Hazrati Imam Complex, Tashkent', 'Kosmonavtlar metro station, Tashkent', 'Museum of Applied Arts, Tashkent'],
  fergana: ['Yodgorlik Silk Factory, Margilan', 'Rishtan, Uzbekistan', 'Khudayar Khan Palace, Kokand', 'Jami Mosque, Kokand'],
  zaamin: ['Zaamin National Park, Uzbekistan', null, 'Suffa Plateau, Uzbekistan'],
  samarkand: ['Registan, Samarkand', 'Shah-i-Zinda, Samarkand', 'Gur-e-Amir, Samarkand', 'Bibi-Khanym Mosque, Samarkand'],
  nurata: [null, 'Aydar Lake, Uzbekistan', 'Nurata, Uzbekistan'],
  bukhara: ['Po-i-Kalyan, Bukhara', 'Ark of Bukhara, Bukhara', 'Lyabi-Hauz, Bukhara', 'Chor Minor, Bukhara'],
  khiva: ['Kalta Minor, Khiva', 'Juma Mosque, Khiva', 'Islam Khoja Minaret, Khiva', 'Tash Khauli Palace, Khiva'],
  muynak: ['Moynaq Ship Cemetery, Uzbekistan', 'Savitsky Museum, Nukus', null],
};
/** Cities small enough to see all four sights on one walk. */
const WALK: CityId[] = ['samarkand', 'bukhara', 'khiva'];

const url = (path: string, query: Record<string, string>) => `https://www.google.com/maps/${path}/?${new URLSearchParams({ api: '1', ...query })}`;
export const mapOf = (city: CityId, sight: number) => { const query = PLACE[city][sight]; return query ? url('search', { query }) : null; };
export const walkOf = (city: CityId) => {
  if (!WALK.includes(city)) return null;
  const [origin, ...rest] = PLACE[city] as string[];
  return url('dir', { origin, destination: rest.at(-1)!, waypoints: rest.slice(0, -1).join('|'), travelmode: 'walking' });
};
