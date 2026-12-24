import type { BookingStatus, Kind, Role, Sub, Unit } from '../lib/data/types.ts';
import type { L } from '../lib/i18n.ts';
import type { Interest } from '../lib/suggest.ts';
import type { Level } from '../lib/plan.ts';

const l = (uz: string, ru: string, en: string): L => ({ uz, ru, en });
export const SUB: Record<Sub, L> = {
  hotel: l('Mehmonxona', 'Отель', 'Hotel'), hostel: l('Hostel', 'Хостел', 'Hostel'), guesthouse: l('Mehmon uyi', 'Гостевой дом', 'Guesthouse'), family: l('Oilaviy uy', 'Семейный дом', 'Family home'),
  train: l('Poyezd', 'Поезд', 'Train'), flight: l('Samolyot', 'Самолёт', 'Flight'), bus: l('Avtobus', 'Автобус', 'Bus'), taxi: l('Taksi', 'Такси', 'Taxi'), transfer: l('Transfer', 'Трансфер', 'Transfer'), rental: l('Avto ijara', 'Аренда авто', 'Car rental'),
  culture: l('Tarix va madaniyat', 'История и культура', 'History and culture'), eco: l('Ekoturizm', 'Экотуризм', 'Ecotourism'), food: l('Gastronomiya', 'Гастрономия', 'Food'), adventure: l('Sarguzasht', 'Приключения', 'Adventure'), workshop: l('Hunarmandchilik', 'Мастер-классы', 'Workshops'),
  guide: l('Gid', 'Гид', 'Guide'),
};
export const KIND: Record<Kind, L> = { stay: l('Turar joy', 'Проживание', 'Stays'), transport: l('Transport', 'Транспорт', 'Transport'), experience: l('Turlar va tajribalar', 'Туры и впечатления', 'Tours & experiences'), guide: l('Gidlar', 'Гиды', 'Guides') };
export const UNIT: Record<Unit, L> = { night: l('kecha', 'ночь', 'night'), person: l('kishi', 'человек', 'person'), day: l('kun', 'день', 'day'), car: l('mashina', 'машина', 'car') };
export const STATUS: Record<BookingStatus, L> = { pending: l('Javob kutilmoqda', 'Ждёт ответа', 'Awaiting reply'), confirmed: l('Tasdiqlangan', 'Подтверждено', 'Confirmed'), declined: l('Rad etilgan', 'Отклонено', 'Declined'), cancelled: l('Bekor qilingan', 'Отменено', 'Cancelled'), completed: l('Yakunlangan', 'Завершено', 'Completed') };
export const ROLE: Record<Role, L> = { traveller: l('Sayohatchi', 'Путешественник', 'Traveller'), partner: l('Hamkor', 'Партнёр', 'Partner'), admin: l('Administrator', 'Администратор', 'Administrator') };
export const LEVEL: Record<Level, L> = { budget: l('Tejamkor', 'Экономно', 'Budget'), mid: l('O‘rtacha', 'Средне', 'Comfort'), high: l('Premium', 'Премиум', 'Premium') };
export const INTEREST_ICON = { history: 'mosque', food: 'food', craft: 'craft', nature: 'mountains', adventure: 'camel' } as const satisfies Record<Interest, string>;
export const COST_ICON = { stay: 'bed', transport: 'train', food: 'food', tickets: 'ticket', guide: 'guide' } as const;
export const INTEREST: Record<Interest, L> = { history: l('Tarix', 'История', 'History'), food: l('Gastronomiya', 'Гастрономия', 'Food'), craft: l('Hunarmandchilik', 'Ремёсла', 'Crafts'), nature: l('Tabiat', 'Природа', 'Nature'), adventure: l('Sarguzasht', 'Приключения', 'Adventure') };
export const COST = { stay: l('Turar joy', 'Проживание', 'Stay'), transport: l('Transport', 'Транспорт', 'Transport'), food: l('Ovqat', 'Еда', 'Food'), tickets: l('Kirish chiptalari', 'Входные билеты', 'Entrance tickets'), guide: l('Gid', 'Гид', 'Guide') };
export const SPOKEN: Record<string, L> = { uz: l('o‘zbek', 'узбекский', 'Uzbek'), ru: l('rus', 'русский', 'Russian'), en: l('ingliz', 'английский', 'English'), zh: l('xitoy', 'китайский', 'Chinese'), ko: l('koreys', 'корейский', 'Korean'), de: l('nemis', 'немецкий', 'German'), fr: l('fransuz', 'французский', 'French') };
