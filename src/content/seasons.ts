import type { L } from '../lib/i18n.ts';
import type { CityId } from './cities.ts';

const l = (uz: string, ru: string, en: string): L => ({ uz, ru, en });

/** Average daily highs and lows, °C, January to December, 1991–2020. Khiva uses Urgench, Mo‘ynoq uses Nukus. Zomin and Nurota have no published table we could check. */
export const CLIMATE: Partial<Record<CityId, { high: number[]; low: number[] }>> = {
  tashkent: { high: [7, 10, 16, 22, 28, 34, 36, 35, 30, 22, 14, 9], low: [-1, 0, 6, 10, 14, 19, 20, 18, 13, 8, 4, 0] },
  samarkand: { high: [7, 10, 15, 22, 27, 33, 35, 33, 29, 22, 15, 9], low: [-1, 0, 5, 10, 14, 18, 20, 18, 14, 8, 3, 0] },
  bukhara: { high: [7, 10, 17, 24, 31, 36, 37, 36, 30, 23, 15, 8], low: [-2, 0, 5, 11, 16, 20, 22, 19, 14, 7, 2, -1] },
  khiva: { high: [3, 6, 14, 22, 29, 34, 36, 34, 28, 20, 11, 4], low: [-6, -4, 2, 9, 15, 19, 21, 18, 12, 5, 0, -4] },
  fergana: { high: [5, 8, 16, 23, 28, 33, 35, 34, 29, 22, 13, 6], low: [-3, 0, 5, 11, 15, 19, 21, 19, 14, 9, 3, -1] },
  muynak: { high: [1, 4, 13, 22, 30, 35, 36, 35, 28, 20, 10, 3], low: [-8, -6, 1, 9, 15, 20, 21, 19, 12, 5, -1, -6] },
};

export const MONTHS: L[] = [
  l('Yanvar', 'Январь', 'January'), l('Fevral', 'Февраль', 'February'), l('Mart', 'Март', 'March'), l('Aprel', 'Апрель', 'April'), l('May', 'Май', 'May'), l('Iyun', 'Июнь', 'June'),
  l('Iyul', 'Июль', 'July'), l('Avgust', 'Август', 'August'), l('Sentyabr', 'Сентябрь', 'September'), l('Oktyabr', 'Октябрь', 'October'), l('Noyabr', 'Ноябрь', 'November'), l('Dekabr', 'Декабрь', 'December'),
];

export type Season = 'best' | 'mild' | 'hot' | 'cold';
export const SEASON: Season[] = ['cold', 'cold', 'mild', 'best', 'best', 'hot', 'hot', 'hot', 'best', 'best', 'mild', 'cold'];
export const SEASON_ICON = { best: 'sun', mild: 'mild', hot: 'hot', cold: 'cold' } as const;
export const SEASON_NAME: Record<Season, L> = { best: l('Eng qulay', 'Лучшее время', 'Best time'), mild: l('Salqin', 'Прохладно', 'Cool'), hot: l('Issiq', 'Жарко', 'Hot'), cold: l('Sovuq, sokin', 'Холодно и тихо', 'Cold and quiet') };
export const SEASON_NOTE: Record<Season, L> = {
  best: l('Kun bo‘yi piyoda yurish yoqimli. Tezyurar poyezd va mehmonxonalar erta to‘ladi, oldindan so‘rang.', 'Приятно гулять весь день. Скоростные поезда и отели заполняются рано, оставляйте заявку заранее.', 'Pleasant for walking all day. Fast trains and hotels fill early, so ask ahead.'),
  mild: l('Obidalarda odam kamroq. Kechqurun uchun iliq kiyim oling.', 'У памятников меньше людей. На вечер возьмите тёплую одежду.', 'Fewer people at the sights. Bring something warm for the evening.'),
  hot: l('Obidalarni ertalab va kechqurun ko‘ring, peshinni soyada o‘tkazing. Tog‘lar shaharlardan salqinroq.', 'Памятники смотрите утром и вечером, полдень проводите в тени. В горах прохладнее, чем в городах.', 'See the sights early and late and spend midday in the shade. The mountains are cooler than the cities.'),
  cold: l('Obidalar deyarli bo‘sh, kun qisqa. O‘tov va cho‘l safarini bahorga qoldiring.', 'У памятников почти никого, дни короткие. Юрты и пустыню лучше отложить до весны.', 'The sights are nearly empty and days are short. Leave yurts and the desert for spring.'),
};

/** `when` holds month numbers, 0 is January. Exact days change every year, so only confirmed ones are written out. */
export interface Event { when: number[]; name: L; place: L; note?: L; city?: CityId }
export const EVENTS: Event[] = [
  { when: [2], name: l('Navro‘z, 21-mart', 'Навруз, 21 марта', 'Navruz, 21 March'), place: l('Butun mamlakat', 'Вся страна', 'Nationwide'), note: l('Sumalak, palov va ko‘cha bayramlari', 'Сумаляк, плов и уличные гулянья', 'Sumalak, plov and street celebrations') },
  { when: [2], name: l('Sharq taomlari festivali', 'Фестиваль блюд Востока', 'Dishes of the East Festival'), place: l('Samarqand', 'Самарканд', 'Samarkand'), city: 'samarkand' },
  { when: [3], name: l('Xalqaro kashtachilik festivali', 'Международный фестиваль вышивки', 'International Embroidery Festival'), place: l('Samarqand', 'Самарканд', 'Samarkand'), city: 'samarkand' },
  { when: [3, 4], name: l('Xalqaro jaz festivali', 'Международный джазовый фестиваль', 'International Jazz Festival'), place: l('Toshkent', 'Ташкент', 'Tashkent'), city: 'tashkent' },
  { when: [4], name: l('Boysun bahori', 'Бойсун бахори', 'Boysun Bahori'), place: l('Boysun, Surxondaryo', 'Байсун, Сурхандарья', 'Boysun, Surkhandarya'), note: l('Xalq qo‘shiqlari, kurash va ko‘pkari', 'Народные песни, борьба и скачки', 'Folk songs, wrestling and horse games') },
  { when: [4], name: l('Zardo‘zlik va zargarlik festivali', 'Фестиваль золотого шитья и ювелирного искусства', 'Gold Embroidery and Jewellery Festival'), place: l('Buxoro', 'Бухара', 'Bukhara'), city: 'bukhara' },
  { when: [4, 5, 6], name: l('Gullar festivali', 'Фестиваль цветов', 'Flower Festival'), place: l('Namangan', 'Наманган', 'Namangan'), city: 'fergana' },
  { when: [7], name: l('Qovun sayli', 'Праздник дыни', 'Melon Festival'), place: l('Xiva', 'Хива', 'Khiva'), city: 'khiva' },
  { when: [7], name: l('Palov festivali', 'Фестиваль плова', 'Plov Festival'), place: l('Samarqand', 'Самарканд', 'Samarkand'), city: 'samarkand' },
  { when: [7], name: l('Uzum sayli', 'Праздник винограда', 'Grape Festival'), place: l('Zarkent, Parkent tumani', 'Заркент, Паркентский район', 'Zarkent, Parkent district'), city: 'tashkent' },
  { when: [8], name: l('Mustaqillik kuni, 1-sentyabr', 'День независимости, 1 сентября', 'Independence Day, 1 September'), place: l('Butun mamlakat', 'Вся страна', 'Nationwide') },
  { when: [8, 9, 10], name: l('Buxoro biennalesi, 2027-yil 3-sentyabr – 21-noyabr', 'Бухарская биеннале, 3 сентября – 21 ноября 2027', 'Bukhara Biennial, 3 September – 21 November 2027'), place: l('Buxoro', 'Бухара', 'Bukhara'), note: l('Zamonaviy san’at tarixiy binolarda', 'Современное искусство в исторических зданиях', 'Contemporary art in historic buildings'), city: 'bukhara' },
  { when: [8], name: l('Xalqaro hunarmandchilik festivali', 'Международный фестиваль ремёсел', 'International Handicrafts Festival'), place: l('Qo‘qon', 'Коканд', 'Kokand'), city: 'fergana' },
  { when: [8], name: l('«Sahro sadosi» festivali', 'Фестиваль «Эхо пустыни»', 'Echo of the Desert Festival'), place: l('Ellikqal’a, Qoraqalpog‘iston', 'Элликкала, Каракалпакстан', 'Ellikkala, Karakalpakstan'), city: 'khiva' },
  { when: [9], name: l('Gilamlar ko‘rgazmasi', 'Выставка ковров', 'Carpet Exhibition'), place: l('Xiva', 'Хива', 'Khiva'), city: 'khiva' },
];

/** Events whose days are already announced. Checked on 24 December 2026. */
export const DATED: { from: string; to?: string; name: L; place: L; city?: CityId }[] = [
  { from: '2027-03-21', name: l('Navro‘z', 'Навруз', 'Navruz'), place: l('Butun mamlakat', 'Вся страна', 'Nationwide') },
  { from: '2027-04-04', name: l('Toshkent marafoni', 'Ташкентский марафон', 'Tashkent Marathon'), place: l('Toshkent', 'Ташкент', 'Tashkent'), city: 'tashkent' },
  { from: '2027-05-27', to: '2027-05-29', name: l('Stihia elektron musiqa festivali', 'Фестиваль электронной музыки Stihia', 'Stihia electronic music festival'), place: l('Mo‘ynoq, kemalar qabristoni', 'Муйнак, кладбище кораблей', 'Muynak, the ship cemetery'), city: 'muynak' },
  { from: '2027-08-31', name: l('Robert Plant konserti', 'Концерт Роберта Планта', 'Robert Plant in concert'), place: l('Xalqlar do‘stligi saroyi, Toshkent', 'Дворец дружбы народов, Ташкент', 'Palace of Peoples’ Friendship, Tashkent'), city: 'tashkent' },
  { from: '2027-09-01', name: l('Mustaqillik kuni', 'День независимости', 'Independence Day'), place: l('Butun mamlakat', 'Вся страна', 'Nationwide') },
  { from: '2027-09-03', to: '2027-11-21', name: l('Buxoro biennalesi', 'Бухарская биеннале', 'Bukhara Biennial'), place: l('Buxoro, kirish bepul', 'Бухара, вход свободный', 'Bukhara, free entry'), city: 'bukhara' },
  { from: '2027-11-13', to: '2027-11-14', name: l('Samarqand marafoni', 'Самаркандский марафон', 'Samarkand Marathon'), place: l('Registon maydoni', 'Площадь Регистан', 'Registan Square'), city: 'samarkand' },
];
