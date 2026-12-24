import type { Listing, Sub, Unit, Kind } from '../lib/data/types.ts';
import type { L } from '../lib/i18n.ts';
import type { CityId } from './cities.ts';

const SAMPLE: Partial<Record<Sub, Listing['amenities']>> = {
  hotel: ['wifi', 'breakfast', 'ac', 'parking'], hostel: ['wifi', 'kitchen', 'laundry'], guesthouse: ['wifi', 'breakfast', 'ac'], family: ['breakfast', 'family'],
  food: ['meal'], eco: ['meal', 'pickup'], adventure: ['pickup'], workshop: ['family'], culture: ['ticket'],
};
/**
 * Sample catalogue. Every stay, experience and guide here is made up for the demo and marked `demo: true`,
 * so the site labels it. Transport entries describe real routes; see `source` notes in transport().
 */
const make = (id: string, kind: Kind, sub: Sub, city: CityId, name: L, about: L, price: number | null, unit: Unit, rest: Partial<Listing> = {}): Listing => ({
  id, kind, sub, city, to: null, name, about, price, unit, hours: null, languages: [], rating: null, reviews: 0, photo: null, photos: [], amenities: SAMPLE[sub] ?? [], cancel: kind === 'transport' ? null : 'd5', closed: [],
  featured: false, status: 'published', demo: true, partner_id: null, ...rest,
});
const same = (s: string): L => ({ uz: s, ru: s, en: s });
const l = (uz: string, ru: string, en: string): L => ({ uz, ru, en });

const stays: Listing[] = [
  make('s1', 'stay', 'hotel', 'tashkent', same('Navruz Toshkent Hotel'), l('Metroga besh daqiqa, nonushta narxga kiradi.', 'Пять минут до метро, завтрак включён.', 'Five minutes from the metro, breakfast included.'), 55, 'night', { photo: 'hazratiImam' }),
  make('s2', 'stay', 'guesthouse', 'tashkent', same('Chorsu Boutique'), l('Eski shahar markazida, bozor yonida.', 'В старом городе, рядом с базаром.', 'In the old town, next to the bazaar.'), 38, 'night', { photo: 'chorsu' }),
  make('s3', 'stay', 'hostel', 'tashkent', same('Metro Hostel'), l('Umumiy xonalar, oshxona va kir yuvish.', 'Общие комнаты, кухня и стирка.', 'Shared rooms, a kitchen and laundry.'), 14, 'night', { photo: 'kukeldash' }),
  make('s4', 'stay', 'hotel', 'samarkand', same('Registon Palace'), l('Registonga qaragan xonalar, tomda choyxona.', 'Номера с видом на Регистан, чайхана на крыше.', 'Rooms facing the Registan and a rooftop teahouse.'), 62, 'night', { photo: 'shahiZinda', featured: true }),
  make('s5', 'stay', 'family', 'samarkand', same('Silk Road Mahalla Uyi'), l('Oila bilan yashaysiz, kechqurun birga palov damlaysiz.', 'Живёте в семье, вечером вместе готовите плов.', 'Stay with a family and cook plov together in the evening.'), 34, 'night', { photo: 'sherdor' }),
  make('s6', 'stay', 'hotel', 'samarkand', same('Bibixonim Hotel'), l('Markazda, Siyob bozoriga piyoda.', 'В центре, пешком до Сиабского базара.', 'Central, a walk from Siab Bazaar.'), 48, 'night', { photo: 'bibiKhanym' }),
  make('s7', 'stay', 'hostel', 'samarkand', same('Timur Hostel'), l('Hovlili hostel, velosiped ijarasi bor.', 'Хостел с двором, есть прокат велосипедов.', 'A hostel around a courtyard, with bikes to rent.'), 12, 'night', { photo: 'gurEmir' }),
  make('s8', 'stay', 'guesthouse', 'bukhara', same('Labi Hovuz Boutique'), l('Tarixiy hovuz yonidagi eski savdogar uyi.', 'Старый купеческий дом у исторического пруда.', 'An old merchant’s house beside the historic pool.'), 45, 'night', { photo: 'lyabiHauz', featured: true }),
  make('s9', 'stay', 'guesthouse', 'bukhara', same('Ark Madrasa Stay'), l('Madrasa hujralaridagi sokin xonalar.', 'Тихие комнаты в кельях медресе.', 'Quiet rooms in the cells of a madrasa.'), 36, 'night', { photo: 'ark' }),
  make('s10', 'stay', 'hotel', 'khiva', same('Ichan Qal’a Madrasa Hotel'), l('Qal’a devorlari ichida, nonushta bilan.', 'Внутри крепостных стен, с завтраком.', 'Inside the city walls, with breakfast.'), 40, 'night', { photo: 'khivaGate' }),
  make('s11', 'stay', 'family', 'khiva', same('Khiva Orient'), l('Oilaviy uy, tomdan minoralar ko‘rinadi.', 'Семейный дом, с крыши видны минареты.', 'A family home with minaret views from the roof.'), 30, 'night', { photo: 'islamKhodja' }),
  make('s12', 'stay', 'guesthouse', 'nurata', l('Qizilqum o‘tov lageri', 'Юрточный лагерь «Кызылкум»', 'Kyzylkum yurt camp'), l('O‘tovda tunash, kechki ovqat va gulxan.', 'Ночь в юрте, ужин и костёр.', 'A night in a yurt with dinner and a campfire.'), 45, 'night', { photo: 'yurts', featured: true }),
  make('s13', 'stay', 'family', 'fergana', l('Rishton kulolining uyi', 'Дом гончара в Риштане', 'A potter’s home in Rishtan'), l('Ustaxona hovlida, kechki ovqat oila bilan.', 'Мастерская во дворе, ужин с семьёй.', 'The workshop is in the yard and dinner is with the family.'), 28, 'night', { photo: 'kokand' }),
  make('s14', 'stay', 'family', 'zaamin', l('Archazor mehmon uyi', 'Гостевой дом «Арча»', 'Juniper guesthouse'), l('Tog‘ yo‘llari boshida, uch mahal ovqat.', 'У начала горных троп, трёхразовое питание.', 'Where the trails begin, with three meals a day.'), 32, 'night'),
  make('s15', 'stay', 'guesthouse', 'muynak', l('Mo‘ynoq mehmon uyi', 'Гостевой дом в Муйнаке', 'Moynaq guesthouse'), l('Kemalar qabristoniga piyoda boriladi.', 'Пешком до кладбища кораблей.', 'A walk from the ship graveyard.'), 25, 'night'),
];

const experiences: Listing[] = [
  make('e1', 'experience', 'food', 'tashkent', l('Palov master-klassi', 'Мастер-класс по плову', 'Plov cooking class'), l('Bozordan masalliq olib, oshpaz bilan birga pishirasiz.', 'Покупаете продукты на базаре и готовите вместе с поваром.', 'Shop at the bazaar, then cook alongside a plov master.'), 20, 'person', { hours: 3, photo: 'spices', featured: true }),
  make('e2', 'experience', 'culture', 'samarkand', l('Registon kechqurun', 'Вечерний Регистан', 'The Registan by evening'), l('Uch madrasa tarixi va yoritilgan maydon.', 'История трёх медресе и подсвеченная площадь.', 'The story of three madrasas, ending on the lit square.'), 22, 'person', { hours: 3, photo: 'registan' }),
  make('e3', 'experience', 'workshop', 'samarkand', l('Konigilda qog‘oz tayyorlash', 'Бумажная мастерская в Конигиле', 'Paper making in Konigil'), l('Tut po‘stlog‘idan o‘z varag‘ingizni quyasiz.', 'Сделаете свой лист из коры шелковицы.', 'Make your own sheet from mulberry bark.'), 18, 'person', { hours: 2, photo: 'gurEmir' }),
  make('e4', 'experience', 'workshop', 'bukhara', l('Kulolchilik darsi', 'Урок гончарного дела', 'Pottery lesson'), l('O‘z kosangizni yasab, bo‘yaysiz.', 'Вылепите и распишете свою пиалу.', 'Shape and paint your own bowl.'), 25, 'person', { hours: 2, photo: 'boloHauz' }),
  make('e5', 'experience', 'workshop', 'khiva', l('Yog‘och o‘ymakorligi', 'Резьба по дереву', 'Wood carving'), l('Usta bilan amaliy dars, ishingizni olib ketasiz.', 'Практический урок с мастером, работу забираете с собой.', 'A hands-on lesson with a master; take your work home.'), 15, 'person', { hours: 2, photo: 'jumaKhiva' }),
  make('e6', 'experience', 'culture', 'khiva', l('Ichan qal’a quyosh botishida', 'Ичан-Кала на закате', 'Itchan Kala at sunset'), l('Devor ustidan sayr va xonlik tarixi.', 'Прогулка по стене и история ханства.', 'A walk along the wall and the story of the khanate.'), 18, 'person', { hours: 2.5, photo: 'khivaDusk', featured: true }),
  make('e7', 'experience', 'adventure', 'nurata', l('Qizilqumda tuya safari', 'На верблюдах по Кызылкуму', 'Camel trek in the Kyzylkum'), l('Qum tepalari bo‘ylab yurish va cho‘lda choy.', 'Путь по барханам и чай в пустыне.', 'A ride over the dunes with tea in the desert.'), 30, 'person', { hours: 3, photo: 'camels', featured: true }),
  make('e8', 'experience', 'eco', 'tashkent', l('Chimyonda piyoda sayr', 'Поход в Чимгане', 'Hiking in Chimgan'), l('Toshkentdan bir kunlik chiqish, yengil yo‘l.', 'Поездка на день из Ташкента, лёгкая тропа.', 'A day out from Tashkent on an easy trail.'), 40, 'person', { hours: 9, photo: 'chimgan' }),
  make('e9', 'experience', 'eco', 'zaamin', l('Zomin archazorlari bo‘ylab', 'По арчовым лесам Заамина', 'Through the junipers of Zaamin'), l('Osma ko‘prik va yaylovlar, mahalliy yo‘lboshchi bilan.', 'Подвесной мост и луга с местным проводником.', 'The suspension bridge and meadows with a local guide.'), 28, 'person', { hours: 6 }),
  make('e10', 'experience', 'food', 'bukhara', l('Buxoro taomlari sayri', 'Гастропрогулка по Бухаре', 'A Bukhara food walk'), l('Oshi sofi, tandir somsa va choyxona.', 'Оши-софи, самса из тандыра и чайхана.', 'Oshi sofi plov, tandoor samsa and a teahouse.'), 24, 'person', { hours: 3, photo: 'poiKalon' }),
  make('e11', 'experience', 'adventure', 'khiva', l('Cho‘l qal’alariga safar', 'Поездка к крепостям пустыни', 'Desert fortress day trip'), l('Ayozqal’a va Tuproqqal’a, transport bilan.', 'Аяз-Кала и Топрак-Кала, с транспортом.', 'Ayaz Kala and Toprak Kala, transport included.'), 45, 'person', { hours: 9, photo: 'qizilQala' }),
  make('e12', 'experience', 'culture', 'fergana', l('Marg‘ilon ipagi va Qo‘qon', 'Маргиланский шёлк и Коканд', 'Margilan silk and Kokand'), l('Pilladan matogacha, keyin xon saroyi.', 'От кокона до ткани, затем дворец хана.', 'From cocoon to cloth, then the khan’s palace.'), 35, 'person', { hours: 7, photo: 'kokandCeiling' }),
];

const guides: Listing[] = [
  make('g1', 'guide', 'guide', 'samarkand', same('Akmal K.'), l('Temuriylar me’morchiligi bo‘yicha gid.', 'Гид по архитектуре Темуридов.', 'Guide to Timurid architecture.'), 45, 'day', { languages: ['uz', 'en', 'ru'], photo: 'registan', featured: true }),
  make('g2', 'guide', 'guide', 'bukhara', same('Nodira R.'), l('Eski shahar, hunarmandlar va oilaviy sayrlar.', 'Старый город, мастера и семейные прогулки.', 'The old town, its craftspeople and family walks.'), 45, 'day', { languages: ['uz', 'en', 'zh'], photo: 'samanid' }),
  make('g3', 'guide', 'guide', 'khiva', same('Sardor J.'), l('Ichan qal’a va Xorazm qal’alari.', 'Ичан-Кала и крепости Хорезма.', 'Itchan Kala and the fortresses of Khorezm.'), 45, 'day', { languages: ['uz', 'en', 'ko'], photo: 'kaltaMinor' }),
  make('g4', 'guide', 'guide', 'tashkent', same('Dilnoza A.'), l('Metro, modernizm va bozorlar.', 'Метро, модернизм и базары.', 'Metro stations, modernism and markets.'), 50, 'day', { languages: ['uz', 'ru', 'en', 'de'], photo: 'instruments' }),
  make('g5', 'guide', 'guide', 'fergana', same('Jahongir T.'), l('Kulollar, ipakchilar va qishloq bozorlari.', 'Гончары, шелкоткачи и сельские базары.', 'Potters, silk weavers and village markets.'), 40, 'day', { languages: ['uz', 'ru', 'en'], photo: 'kokand' }),
  make('g6', 'guide', 'guide', 'nurata', same('Bekzod S.'), l('Cho‘l, yulduzlar va tog‘ qishloqlari.', 'Пустыня, звёзды и горные сёла.', 'Desert, stars and mountain villages.'), 40, 'day', { languages: ['uz', 'en'], photo: 'desertSunset' }),
];

const UZS = 12000, KM = 0.3;
const ride = (id: string, sub: Sub, city: CityId, to: CityId, hours: number, price: number | null, unit: Unit, name: L, about: L): Listing =>
  make(id, 'transport', sub, city, name, about, price, unit, { to, hours, demo: false });
const train = (id: string, a: CityId, b: CityId, h: number, uzs: number) => ride(id, 'train', a, b, h, Math.round((uzs / UZS) * 100) / 100, 'person',
  l('Poyezd', 'Поезд', 'Train'), l('Ekonom o‘rindiq, 2026-yil oktyabrdagi ochiq narx.', 'Место в экономклассе, открытая цена октября 2026 года.', 'Economy seat, public fare from October 2026.'));
const flight = (id: string, b: CityId, h: number, port: L) => ride(id, 'flight', 'tashkent', b, h, null, 'person',
  l('Samolyot', 'Самолёт', 'Flight'), port);
const bus = (id: string, a: CityId, b: CityId, h: number) => ride(id, 'bus', a, b, h, null, 'person',
  l('Avtobus', 'Автобус', 'Bus'), l('Shaharlararo qatnov, joy va narx so‘rov bo‘yicha.', 'Междугородний рейс, место и цена по запросу.', 'Intercity service; seat and price on request.'));
const car = (id: string, sub: 'taxi' | 'transfer', a: CityId, b: CityId, h: number, km: number) => ride(id, sub, a, b, h, Math.round(km * KM * (sub === 'taxi' ? 1 : 1.25)), 'car',
  sub === 'taxi' ? l('Shaharlararo taksi', 'Междугороднее такси', 'Intercity taxi') : l('Shaxsiy transfer', 'Индивидуальный трансфер', 'Private transfer'),
  l(`Masofa bo‘yicha hisob: ${km} km, 3 kishigacha.`, `Расчёт по расстоянию: ${km} км, до 3 человек.`, `Estimated by distance: ${km} km, up to 3 people.`));

const transport: Listing[] = [
  train('t1', 'tashkent', 'samarkand', 2.2, 311000), train('t2', 'samarkand', 'bukhara', 1.7, 225000), train('t3', 'tashkent', 'bukhara', 3.8, 509000),
  train('t4', 'bukhara', 'khiva', 3.5, 332000), train('t5', 'samarkand', 'khiva', 5.5, 518000), train('t6', 'tashkent', 'khiva', 7.7, 780000), train('t7', 'tashkent', 'fergana', 3.7, 249840),
  flight('f1', 'khiva', 1.7, l('Urganch aeroporti, Xivaga mashinada 40 daqiqacha.', 'Аэропорт Ургенча, до Хивы около 40 минут на машине.', 'Urgench airport, about 40 minutes by car from Khiva.')),
  flight('f2', 'bukhara', 1.2, l('Buxoro aeroporti.', 'Аэропорт Бухары.', 'Bukhara airport.')),
  flight('f3', 'muynak', 1.8, l('Nukus aeroporti, Mo‘ynoqqa yana 3 soatcha yo‘l.', 'Аэропорт Нукуса, до Муйнака ещё около 3 часов.', 'Nukus airport, then about 3 hours by road to Moynaq.')),
  bus('b1', 'tashkent', 'samarkand', 5), bus('b2', 'samarkand', 'bukhara', 5), bus('b3', 'bukhara', 'khiva', 8),
  car('c1', 'taxi', 'tashkent', 'samarkand', 4.5, 310), car('c2', 'taxi', 'samarkand', 'bukhara', 4, 270), car('c3', 'taxi', 'bukhara', 'khiva', 7, 450), car('c4', 'taxi', 'tashkent', 'fergana', 5, 320),
  car('c5', 'transfer', 'tashkent', 'zaamin', 4, 230), car('c6', 'transfer', 'zaamin', 'samarkand', 3, 160), car('c7', 'transfer', 'samarkand', 'nurata', 4, 230),
  car('c8', 'transfer', 'nurata', 'bukhara', 4, 220), car('c9', 'transfer', 'khiva', 'muynak', 5.5, 370), car('c10', 'transfer', 'tashkent', 'samarkand', 4.5, 310),
  make('r1', 'transport', 'rental', 'tashkent', l('Avtomobil ijarasi: sedan', 'Аренда авто: седан', 'Car rental: sedan'), l('Haydovchisiz, sug‘urta bilan.', 'Без водителя, со страховкой.', 'Self-drive, insurance included.'), 40, 'day'),
  make('r2', 'transport', 'rental', 'samarkand', l('Avtomobil ijarasi: krossover', 'Аренда авто: кроссовер', 'Car rental: crossover'), l('Tog‘ yo‘llari uchun, haydovchisiz.', 'Для горных дорог, без водителя.', 'For mountain roads, self-drive.'), 60, 'day'),
];

export const DEMO_LISTINGS: Listing[] = [...stays, ...experiences, ...guides, ...transport];
