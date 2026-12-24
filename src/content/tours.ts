import type { L } from '../lib/i18n.ts';
import type { CityId } from './cities.ts';
import type { PhotoKey } from './photos.ts';

export interface Tour { slug: string; name: L; about: L; for: L; stops: [CityId, number][]; photo: PhotoKey }

/** Ready-made routes. Prices and day plans come from lib/plan.ts, so they match the planner. */
export const TOURS: Tour[] = [
  {
    slug: 'classic', photo: 'kaltaMinor',
    name: { uz: 'To‘rt shahar', ru: 'Четыре города', en: 'Four cities' },
    about: { uz: 'Toshkent, Samarqand, Buxoro va Xiva. Hammasi poyezdda, shoshilmasdan.', ru: 'Ташкент, Самарканд, Бухара и Хива. Всё на поездах и без спешки.', en: 'Tashkent, Samarkand, Bukhara and Khiva, all by train and without rushing.' },
    for: { uz: 'Birinchi marta kelayotganlar uchun', ru: 'Для первой поездки', en: 'For a first visit' },
    stops: [['tashkent', 1], ['samarkand', 2], ['bukhara', 2], ['khiva', 2]],
  },
  {
    slug: 'weekend', photo: 'shahiZinda',
    name: { uz: 'Samarqandda dam olish kunlari', ru: 'Выходные в Самарканде', en: 'A weekend in Samarkand' },
    about: { uz: 'Toshkentdan tezyurar poyezdda ikki soatcha. Ikki kecha, uch kun.', ru: 'Около двух часов на скоростном поезде из Ташкента. Две ночи, три дня.', en: 'About two hours from Tashkent on the fast train. Two nights, three days.' },
    for: { uz: 'Vaqti kam bo‘lganlar uchun', ru: 'Когда мало времени', en: 'For when time is short' },
    stops: [['samarkand', 2]],
  },
  {
    slug: 'desert', photo: 'camels',
    name: { uz: 'Shahar va cho‘l', ru: 'Города и пустыня', en: 'Cities and desert' },
    about: { uz: 'Samarqanddan Buxoroga to‘g‘ri emas, Qizilqum orqali: bir kecha o‘tovda.', ru: 'Из Самарканда в Бухару не напрямую, а через Кызылкумы, с ночью в юрте.', en: 'From Samarkand to Bukhara the long way, through the Kyzylkum, with a night in a yurt.' },
    for: { uz: 'Tabiat va sokinlik istaganlar uchun', ru: 'Для тех, кто ищет природу и тишину', en: 'For nature and quiet' },
    stops: [['samarkand', 2], ['nurata', 1], ['bukhara', 2]],
  },
  {
    slug: 'crafts', photo: 'kokandCeiling',
    name: { uz: 'Hunarmandlar yo‘li', ru: 'Путь мастеров', en: 'The makers’ route' },
    about: { uz: 'Marg‘ilon ipagi, Rishton kulollari, Samarqand qog‘ozi va Buxoro misgarlari.', ru: 'Маргиланский шёлк, риштанская керамика, самаркандская бумага и бухарские чеканщики.', en: 'Margilan silk, Rishtan pottery, Samarkand paper and Bukhara coppersmiths.' },
    for: { uz: 'Qo‘l mehnatini qadrlaydiganlar uchun', ru: 'Для ценителей ручной работы', en: 'For people who love handmade things' },
    stops: [['tashkent', 1], ['fergana', 2], ['samarkand', 3], ['bukhara', 2]],
  },
  {
    slug: 'aral', photo: 'moynaqShips',
    name: { uz: 'Xorazm va Orol', ru: 'Хорезм и Арал', en: 'Khorezm and the Aral' },
    about: { uz: 'Xiva devorlaridan qumdagi kemalargacha. Uzoq yo‘l, kam odam.', ru: 'От стен Хивы до кораблей на песке. Долгая дорога и мало людей.', en: 'From the walls of Khiva to ships in the sand. Long roads and few people.' },
    for: { uz: 'O‘zbekistonni avval ko‘rganlar uchun', ru: 'Для тех, кто уже был в Узбекистане', en: 'For a second visit' },
    stops: [['khiva', 3], ['muynak', 1]],
  },
];
