import type { L } from '../lib/i18n.ts';
import type { CityId } from './cities.ts';
import type { PhotoKey } from './photos.ts';

export interface HiddenPlace { id: string; near: CityId; type: 'nature' | 'village' | 'heritage'; photo: PhotoKey | null; name: L; region: L; text: L; tip: L }

/** Lesser-known places. `near` is the stop in the planner from which each is easiest to reach. */
export const HIDDEN: HiddenPlace[] = [
  { id: 'shahrisabz', near: 'samarkand', type: 'heritage', photo: 'aksaray',
    name: { uz: 'Shahrisabz', ru: 'Шахрисабз', en: 'Shahrisabz' }, region: { uz: 'Qashqadaryo', ru: 'Кашкадарья', en: 'Kashkadarya' },
    text: { uz: 'Amir Temur tug‘ilgan yurt. Oqsaroyning omon qolgan ikki ulkan ustuni saroy qanchalik katta bo‘lganini ko‘rsatadi.', ru: 'Родина Амира Темура. Два уцелевших пилона дворца Аксарай показывают, каким огромным он был.', en: 'Amir Temur’s birthplace. The two surviving towers of Ak-Saray palace show how vast it once was.' },
    tip: { uz: 'Samarqanddan tog‘ dovoni orqali bir kunlik safar.', ru: 'Поездка на день из Самарканда через горный перевал.', en: 'A day trip from Samarkand over a mountain pass.' } },
  { id: 'nuratau', near: 'nurata', type: 'village', photo: null,
    name: { uz: 'Sentob va Nurota qishloqlari', ru: 'Сентаб и сёла Нуратау', en: 'Sentob and the Nuratau villages' }, region: { uz: 'Navoiy va Jizzax', ru: 'Навои и Джизак', en: 'Navoi and Jizzakh' },
    text: { uz: 'Tosh uylar, yong‘oqzorlar va oilaviy mehmon uylari. Sayohatchilar mahalliy oilalar bilan yashab, birga ovqatlanadi.', ru: 'Каменные дома, ореховые сады и семейные гостевые дома. Гости живут и едят вместе с местными семьями.', en: 'Stone houses, walnut groves and family guesthouses where visitors live and eat with their hosts.' },
    tip: { uz: 'O‘tov lagerida bir kecha bilan birga rejalang.', ru: 'Хорошо сочетается с ночью в юрте.', en: 'Pairs well with a night in a yurt.' } },
  { id: 'kyzylkum', near: 'nurata', type: 'nature', photo: 'camels',
    name: { uz: 'Qizilqum va Aydarko‘l', ru: 'Кызылкум и Айдаркуль', en: 'Kyzylkum and Lake Aydarkul' }, region: { uz: 'Navoiy', ru: 'Навои', en: 'Navoi' },
    text: { uz: 'O‘tovda tunash, tuyada sayr va cho‘l o‘rtasidagi katta ko‘l.', ru: 'Ночь в юрте, прогулка на верблюдах и большое озеро посреди пустыни.', en: 'A night in a yurt, a camel ride and a wide lake in the middle of the desert.' },
    tip: { uz: 'Eng yaxshi payt aprel–iyun va sentyabr–oktyabr.', ru: 'Лучше всего апрель–июнь и сентябрь–октябрь.', en: 'Best in April–June and September–October.' } },
  { id: 'elliqala', near: 'khiva', type: 'heritage', photo: 'qizilQala',
    name: { uz: 'Elliqal’a: cho‘l qal’alari', ru: 'Элликкала: крепости пустыни', en: 'Elliqala: the desert fortresses' }, region: { uz: 'Qoraqalpog‘iston', ru: 'Каракалпакстан', en: 'Karakalpakstan' },
    text: { uz: 'Ayozqal’a, Tuproqqal’a va Qizilqal’a: qadimgi Xorazmning paxsadan qurilgan qal’alari.', ru: 'Аяз-Кала, Топрак-Кала и Кызыл-Кала: глинобитные крепости древнего Хорезма.', en: 'Ayaz Kala, Toprak Kala and Qyzyl Qala: mud-brick strongholds of ancient Khorezm.' },
    tip: { uz: 'Xivadan mashinada bir kunlik safar. Suv oling.', ru: 'Поездка на день из Хивы на машине. Возьмите воду.', en: 'A day trip by car from Khiva. Take water.' } },
  { id: 'aral', near: 'muynak', type: 'heritage', photo: 'moynaqShips',
    name: { uz: 'Nukus va Mo‘ynoq', ru: 'Нукус и Муйнак', en: 'Nukus and Moynaq' }, region: { uz: 'Qoraqalpog‘iston', ru: 'Каракалпакстан', en: 'Karakalpakstan' },
    text: { uz: 'Savitskiy muzeyidagi avangard to‘plami va sobiq dengiz tubida qolgan kemalar.', ru: 'Авангард в музее Савицкого и корабли на дне бывшего моря.', en: 'The avant-garde collection of the Savitsky Museum and ships stranded on a former seabed.' },
    tip: { uz: 'Yo‘l uzoq: kamida ikki kun ajrating.', ru: 'Дорога долгая: заложите минимум два дня.', en: 'It is a long road, so allow at least two days.' } },
  { id: 'chimgan', near: 'tashkent', type: 'nature', photo: 'chimganSunset',
    name: { uz: 'Chimyon va Chorvoq', ru: 'Чимган и Чарвак', en: 'Chimgan and Charvak' }, region: { uz: 'Toshkent viloyati', ru: 'Ташкентская область', en: 'Tashkent region' },
    text: { uz: 'G‘arbiy Tyanshan tog‘lari: yozda piyoda yo‘llar va suv ombori, qishda chang‘i.', ru: 'Западный Тянь-Шань: летом тропы и водохранилище, зимой лыжи.', en: 'The Western Tian Shan: trails and a reservoir in summer, skiing in winter.' },
    tip: { uz: 'Toshkentdan bir kunda borib kelsa bo‘ladi.', ru: 'Можно съездить из Ташкента на один день.', en: 'An easy day out from Tashkent.' } },
  { id: 'kokand', near: 'fergana', type: 'heritage', photo: 'kokandCeiling',
    name: { uz: 'Qo‘qon va Rishton', ru: 'Коканд и Риштан', en: 'Kokand and Rishtan' }, region: { uz: 'Farg‘ona vodiysi', ru: 'Ферганская долина', en: 'Fergana Valley' },
    text: { uz: 'Xon saroyi va avloddan avlodga o‘tib kelayotgan ko‘k sirli kulolchilik.', ru: 'Дворец хана и синяя керамика, секреты которой передают из поколения в поколение.', en: 'A khan’s palace, and blue-glazed pottery handed down from generation to generation.' },
    tip: { uz: 'Ustaxonada o‘zingiz idish bo‘yab ko‘ring.', ru: 'В мастерской можно расписать посуду самому.', en: 'Try painting a dish yourself at a workshop.' } },
  { id: 'zaamin', near: 'zaamin', type: 'nature', photo: null,
    name: { uz: 'Zomin milliy bog‘i', ru: 'Зааминский национальный парк', en: 'Zaamin National Park' }, region: { uz: 'Jizzax', ru: 'Джизак', en: 'Jizzakh' },
    text: { uz: 'Archazorlar, baland yaylovlar va yozda ham salqin havo.', ru: 'Арчовые леса, высокогорные луга и прохлада даже летом.', en: 'Juniper forests, high meadows and cool air even in summer.' },
    tip: { uz: 'May–oktyabr oylari qulay.', ru: 'Удобнее всего с мая по октябрь.', en: 'May to October is the season.' } },
  { id: 'boysun', near: 'samarkand', type: 'village', photo: null,
    name: { uz: 'Boysun', ru: 'Байсун', en: 'Boysun' }, region: { uz: 'Surxondaryo', ru: 'Сурхандарья', en: 'Surkhandarya' },
    text: { uz: 'Tog‘ tumani, uning madaniy muhiti YUNESKO nomoddiy meros ro‘yxatiga kiritilgan: dostonchilik, kashtachilik, to‘y marosimlari.', ru: 'Горный район, чья культурная среда внесена в список нематериального наследия ЮНЕСКО: эпос, вышивка, свадебные обряды.', en: 'A mountain district whose culture is on UNESCO’s intangible heritage list: epic singing, embroidery and wedding rites.' },
    tip: { uz: 'Janubga alohida safar qiling, mahalliy gid bilan.', ru: 'Планируйте отдельную поездку на юг с местным гидом.', en: 'Plan a separate trip south, with a local guide.' } },
];
