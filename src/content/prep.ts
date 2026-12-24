import type { L } from '../lib/i18n.ts';

/** Things to settle before the trip. `before` is how many days ahead each one is best done. */
export interface Prep { id: string; before: number; name: L; note: L; to?: string; url?: string }
export const PREP: Prep[] = [
  { id: 'train', before: 45, url: 'https://eticket.uzrailpass.uz', name: { uz: 'Poyezd chiptasini oling', ru: 'Купить билеты на поезд', en: 'Buy the train tickets' }, note: { uz: 'Bahor va kuzda ertalabki poyezdlar tez tugaydi.', ru: 'Весной и осенью утренние поезда быстро раскупают.', en: 'Morning trains sell out fast in spring and autumn.' } },
  { id: 'stay', before: 40, to: '/hotels/', name: { uz: 'Turar joyni band qiling', ru: 'Забронировать жильё', en: 'Book the stays' }, note: { uz: 'Avval eng gavjum shaharni hal qiling.', ru: 'Начните с самого популярного города.', en: 'Start with the busiest city.' } },
  { id: 'visa', before: 30, url: 'https://e-visa.gov.uz', name: { uz: 'Viza kerakligini tekshiring', ru: 'Проверить, нужна ли виза', en: 'Check whether you need a visa' }, note: { uz: 'Faqat chet eldan kelayotganlar uchun.', ru: 'Только для гостей из-за рубежа.', en: 'Only for visitors from abroad.' } },
  { id: 'insurance', before: 14, name: { uz: 'Sayohat sug‘urtasini oling', ru: 'Оформить страховку', en: 'Get travel insurance' }, note: { uz: 'Tog‘ va cho‘l yo‘llari ham kirsin.', ru: 'Пусть она покрывает горы и пустыню.', en: 'Make sure it covers mountains and desert.' } },
  { id: 'clothes', before: 7, to: '/when/', name: { uz: 'Kiyimni ob-havoga qarab tanlang', ru: 'Собрать одежду по погоде', en: 'Pack for the weather' }, note: { uz: 'Ziyoratgoh uchun yelka va tizzani yopadigan kiyim ham oling.', ru: 'Возьмите и одежду, закрывающую плечи и колени.', en: 'Bring something that covers shoulders and knees.' } },
  { id: 'money', before: 3, to: '/tips/', name: { uz: 'Karta va naqd so‘mni tayyorlang', ru: 'Подготовить карту и наличные', en: 'Sort out a card and cash' }, note: { uz: 'Bozor va choyxonada naqd pul kerak bo‘ladi.', ru: 'На базаре и в чайхане нужны наличные.', en: 'Bazaars and teahouses want cash.' } },
  { id: 'phone', before: 2, name: { uz: 'Xarita va chiptalarni telefonga saqlang', ru: 'Сохранить карты и билеты в телефоне', en: 'Save maps and tickets offline' }, note: { uz: 'Yo‘lda internet bo‘lmasa ham ochiladi.', ru: 'Откроются и без интернета.', en: 'They will open without a connection.' } },
  { id: 'passport', before: 1, name: { uz: 'Pasport va nusxasini soling', ru: 'Взять паспорт и его копию', en: 'Pack your passport and a copy' }, note: { uz: 'Mehmonxona va poyezdda so‘rashadi.', ru: 'Его спросят в отеле и в поезде.', en: 'Hotels and trains ask for it.' } },
];
