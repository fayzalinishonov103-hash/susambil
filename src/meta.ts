import { CITIES } from './content/cities.ts';
import { TOURS } from './content/tours.ts';
import type { L, Lang } from './lib/i18n.ts';

const l = (uz: string, ru: string, en: string): L => ({ uz, ru, en });
interface Meta { title: L; description: L; index: boolean }
const page = (title: L, description: L, index = true): Meta => ({ title, description, index });
const HOME = page(l('SUSAMBIL: O‘zbekiston bo‘ylab sayohat', 'SUSAMBIL: путешествия по Узбекистану', 'SUSAMBIL: Discover Uzbekistan'), l('Marshrut, transport, turar joy, gid va turlarni bitta platformada rejalang va bron qiling.', 'Маршрут, транспорт, жильё, гиды и туры по Узбекистану на одной платформе.', 'Plan routes, transport, stays, guides and tours in Uzbekistan on one platform.'));

/** Every public page and what search engines and shared links say about it. */
export const PAGES: Record<string, Meta> = {
  '/': HOME,
  '/destinations/': page(l('Yo‘nalishlar', 'Направления', 'Destinations'), l('Samarqand, Buxoro, Xiva, Toshkent, Farg‘ona vodiysi, cho‘l va tog‘lar.', 'Самарканд, Бухара, Хива, Ташкент, Ферганская долина, пустыня и горы.', 'Samarkand, Bukhara, Khiva, Tashkent, the Fergana Valley, desert and mountains.')),
  '/hidden/': page(l('Hidden Uzbekistan: yashirin joylar', 'Hidden Uzbekistan: скрытые места', 'Hidden Uzbekistan'), l('Kam odam biladigan qishloqlar, tabiat va meros joylari.', 'Малоизвестные сёла, природа и памятники.', 'Little-known villages, nature and heritage sites.')),
  '/routes/': page(l('Tayyor marshrutlar', 'Готовые маршруты', 'Ready-made routes'), l('Kunma-kun reja, xarita va taxminiy narx bilan O‘zbekiston marshrutlari.', 'Маршруты по Узбекистану с планом по дням, картой и примерной ценой.', 'Uzbekistan routes with a day-by-day plan, a map and an estimated price.')),
  '/when/': page(l('Qachon borish', 'Когда ехать', 'When to go'), l('O‘zbekistonda har oyning ob-havosi, bayram va festivallari.', 'Погода, праздники и фестивали Узбекистана по месяцам.', 'Weather, holidays and festivals in Uzbekistan month by month.')),
  '/transport/': page(l('Transport', 'Транспорт', 'Transport'), l('Poyezd, samolyot, avtobus, taksi, transfer va avto ijarani solishtiring.', 'Сравните поезд, самолёт, автобус, такси, трансфер и аренду авто.', 'Compare trains, flights, buses, taxis, transfers and car rental.')),
  '/hotels/': page(l('Turar joylar', 'Отели и дома', 'Hotels and homes'), l('Mehmonxona, hostel, mehmon uyi va oilaviy uylar.', 'Отели, хостелы, гостевые и семейные дома Узбекистана.', 'Hotels, hostels, guesthouses and family homes in Uzbekistan.')),
  '/tours/': page(l('Tajribalar', 'Впечатления', 'Experiences'), l('Tarixiy, ekologik, gastronomik turlar va usta darslari.', 'Исторические, эко- и гастротуры, уроки у мастеров.', 'Cultural, eco and food tours, adventure and craft workshops.')),
  '/guides/': page(l('Mahalliy gidlar', 'Местные гиды', 'Local guides'), l('O‘zbekistondagi gidlar: tillar, narx va sharhlar.', 'Гиды по Узбекистану: языки, цены и отзывы.', 'Guides in Uzbekistan: languages, prices and reviews.')),
  '/planner/': page(l('Aqlli sayohat rejasi', 'Умный план поездки', 'Smart travel planner'), l('Qiziqish, muddat va byudjet bo‘yicha kunma-kun marshrut.', 'Маршрут по дням под ваши интересы, срок и бюджет.', 'A day-by-day route for your interests, dates and budget.')),
  '/budget/': page(l('Aqlli byudjet', 'Умный бюджет', 'Smart budget'), l('Safar xarajatini oldindan hisoblang.', 'Рассчитайте стоимость поездки заранее.', 'Work out the cost of your trip in advance.'), false), // moved into the planner, the old address still opens it
  '/about/': page(l('Biz haqimizda', 'О нас', 'About us'), l('SUSAMBIL nima uchun yaratilgan.', 'Зачем создан SUSAMBIL.', 'Why SUSAMBIL exists.')),
  '/contact/': page(l('Aloqa', 'Контакты', 'Contact'), l('Savol yoki taklif yuboring.', 'Отправьте вопрос или предложение.', 'Send a question or an idea.')),
  '/partners/': page(l('Hamkorlar uchun', 'Партнёрам', 'For partners'), l('Mehmonxona, transport, tur yoki gid xizmatini qo‘shing.', 'Добавьте отель, транспорт, тур или услуги гида.', 'List your hotel, transport, tour or guiding.')),
  '/visa/': page(l('O‘zbekistonga viza kerakmi?', 'Нужна ли виза в Узбекистан?', 'Do you need a visa for Uzbekistan?'), l('Pasport davlatini tanlang va viza qoidasini biling.', 'Выберите страну паспорта и узнайте правило.', 'Choose your passport country and see the rule.')),
  '/food/': page(l('Nima yeyish kerak: o‘zbek taomlari', 'Что попробовать: узбекская кухня', 'What to eat in Uzbekistan'), l('Har shaharning o‘z taomi, go‘shtsiz variantlar va dasturxon odobi.', 'Блюда каждого города, варианты без мяса и правила за столом.', 'The dish of each city, meatless options and table manners.')),
  '/tips/': page(l('Foydali maslahatlar', 'Полезные советы', 'Travel tips'), l('Viza, ro‘yxatdan o‘tish, pul va chiptalar.', 'Виза, регистрация, деньги и билеты.', 'Visas, registration, money and tickets.')),
  '/privacy/': page(l('Maxfiylik', 'Конфиденциальность', 'Privacy'), l('Ma’lumotlaringiz bilan nima qilamiz.', 'Что мы делаем с вашими данными.', 'What we do with your data.')),
  '/credits/': page(l('Suratlar mualliflari', 'Авторы фотографий', 'Photo credits'), l('Fotosuratlar va litsenziyalar.', 'Фотографии и лицензии.', 'Photographs and licences.')),
  '/listing/': page(l('Taklif', 'Предложение', 'Listing'), HOME.description, false),
  '/search/': page(l('Qidiruv', 'Поиск', 'Search'), HOME.description, false),
  '/request/': page(l('So‘rovim holati', 'Статус заявки', 'My request'), HOME.description, false),
  '/trip/': page(l('Mening safarim', 'Моя поездка', 'My trip'), HOME.description, false),
  '/login/': page(l('Kirish', 'Вход', 'Sign in'), HOME.description, false),
  '/dashboard/': page(l('Mening kabinetim', 'Мой кабинет', 'My dashboard'), HOME.description, false),
  '/partner/': page(l('Hamkor kabineti', 'Кабинет партнёра', 'Partner dashboard'), HOME.description, false),
  '/admin/': page(l('Boshqaruv paneli', 'Панель управления', 'Admin dashboard'), HOME.description, false),
  ...Object.fromEntries(TOURS.map((r) => [`/routes/${r.slug}/`, page(r.name, r.about)])),
  ...Object.fromEntries(CITIES.map((c) => [`/destinations/${c.id}/`, page(c.name, c.intro)])),
};

export function headFor(path: string, lang: Lang) {
  const p = PAGES[path];
  if (!p) return { title: 'SUSAMBIL', description: HOME.description[lang], index: false };
  return { title: p === HOME ? p.title[lang] : `${p.title[lang]} | SUSAMBIL`, description: p.description[lang], index: p.index };
}
