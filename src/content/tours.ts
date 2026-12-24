import type { L } from '../lib/i18n.ts';
import type { CityId, DayPlan } from './cities.ts';
import type { PhotoKey } from './photos.ts';

export interface Tour { slug: string; name: L; about: L; for: L; stops: [CityId, number][]; photo: PhotoKey;
  /** Days that differ from what the city usually offers, in order. */
  days?: DayPlan[] }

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
    slug: 'ziyorat', photo: 'hazratiImam',
    name: { uz: 'Ziyorat yo‘li', ru: 'Путь паломника', en: 'The pilgrims’ road' },
    about: { uz: 'Hazrati Imom, Shohi Zinda, Imom Buxoriy va Bahouddin Naqshband. Har maskanda bemalol vaqt bor.', ru: 'Хазрати Имам, Шахи-Зинда, Имам аль-Бухари и Бахауддин Накшбанд. На каждое место хватает времени.', en: 'Hazrati Imam, Shah-i-Zinda, Imam al-Bukhari and Bahauddin Naqshband, with unhurried time at each.' },
    for: { uz: 'Oila va kattalar bilan ziyorat uchun', ru: 'Для паломничества с семьёй и старшими', en: 'For a pilgrimage with family and elders' },
    stops: [['tashkent', 1], ['samarkand', 2], ['bukhara', 2]],
    days: [
      { title: { uz: 'Hazrati Imom va Zangiota', ru: 'Хазрати Имам и Зангиата', en: 'Hazrati Imam and Zangiata' }, text: { uz: 'Hazrati Imom majmuasidagi qadimiy Usmon Qur’oni, keyin shahar chetidagi Zangiota maqbarasi.', ru: 'Древний Коран Усмана в комплексе Хазрати Имам, затем мавзолей Зангиата под городом.', en: 'The ancient Uthman Quran at Hazrati Imam, then the Zangiata mausoleum on the edge of the city.' } },
      { title: { uz: 'Shohi Zinda va Hazrati Xizr', ru: 'Шахи-Зинда и Хазрат Хызр', en: 'Shah-i-Zinda and Hazrat Khizr' }, text: { uz: 'Shohi Zindada Qusam ibn Abbos qabri, yaqinida Hazrati Xizr masjidi. Kechqurun Registon va Go‘ri Amir.', ru: 'Могила Кусама ибн Аббаса в Шахи-Зинде, рядом мечеть Хазрат Хызр. Вечером Регистан и Гур-Эмир.', en: 'The tomb of Qusam ibn Abbas at Shah-i-Zinda and the Hazrat Khizr mosque nearby. The Registan and Gur-e-Amir in the evening.' } },
      { title: { uz: 'Imom Buxoriy majmuasi', ru: 'Комплекс Имама аль-Бухари', en: 'The Imam al-Bukhari complex' }, text: { uz: 'Xartang qishlog‘i, Samarqanddan 25 km. Qaytishda Imom Moturidiy va Xoja Ahror Valiy ziyorati.', ru: 'Кишлак Хартанг в 25 км от Самарканда. На обратном пути мавзолей Матуриди и ансамбль Ходжа Ахрар.', en: 'In the village of Khartang, 25 km from Samarkand. The Maturidi mausoleum and the Khoja Ahrar ensemble on the way back.' } },
      { title: { uz: 'Bahouddin Naqshband', ru: 'Бахауддин Накшбанд', en: 'Bahauddin Naqshband' }, text: { uz: 'Qasri Orifondagi majmua va Said Mir Kulol ziyorati. Kechqurun eski shahar.', ru: 'Комплекс в Касри Орифон и мазар Саида Мир Кулала. Вечером старый город.', en: 'The complex in Qasri Orifon and the tomb of Sayyid Mir Kulal. The old town in the evening.' } },
      { title: { uz: 'G‘ijduvon va Chor Bakr', ru: 'Гиждуван и Чор-Бакр', en: 'Gijduvan and Chor-Bakr' }, text: { uz: 'Abduxoliq G‘ijduvoniy maqbarasi (40 km), keyin Sumitondagi Chor Bakr. Bir kunga mashina oling.', ru: 'Мавзолей Абдулхалика Гиждувани (40 км), затем некрополь Чор-Бакр в Сумитане. Возьмите машину на день.', en: 'The mausoleum of Abdulkhaliq Gijduvani (40 km), then the Chor-Bakr necropolis in Sumitan. Take a car for the day.' } },
    ],
  },
  {
    slug: 'aral', photo: 'moynaqShips',
    name: { uz: 'Xorazm va Orol', ru: 'Хорезм и Арал', en: 'Khorezm and the Aral' },
    about: { uz: 'Xiva devorlaridan qumdagi kemalargacha. Uzoq yo‘l, kam odam.', ru: 'От стен Хивы до кораблей на песке. Долгая дорога и мало людей.', en: 'From the walls of Khiva to ships in the sand. Long roads and few people.' },
    for: { uz: 'O‘zbekistonni avval ko‘rganlar uchun', ru: 'Для тех, кто уже был в Узбекистане', en: 'For a second visit' },
    stops: [['khiva', 3], ['muynak', 1]],
  },
];
