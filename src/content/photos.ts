import type { L } from '../lib/i18n.ts';
import type { CityId } from './cities.ts';

export interface Photo { file: string; alt: L; author: string; licence: string; source: string }

const files = import.meta.glob<string>('../assets/photos/*.webp', { eager: true, query: '?url', import: 'default' });
export const photoUrl = (photo: Photo, size?: 'xs' | 'sm' | 'xl'): string | undefined => files[`../assets/photos/${photo.file}${size ? `.${size}` : ''}.webp`];

const commons = (name: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(name).replaceAll('%20', '_')}`;
const flickr = (path: string) => `https://www.flickr.com/photos/${path}`;
const photo = (file: string, uz: string, ru: string, en: string, author: string, licence: string, source: string): Photo =>
  ({ file, alt: { uz, ru, en }, author, licence, source });

/** Freely licensed photographs. Authors and licences are listed on the /credits/ page, which the licences require. */
export const PHOTOS = {
  hazratiImam: photo('hazrati-imam', 'Hazrati Imom majmuasi, Toshkent', 'Комплекс Хазрати Имам, Ташкент', 'Hazrati Imam complex, Tashkent', 'Fabio Achilli', 'CC BY 2.0', flickr('travelourplanet/6136429521')),
  chorsu: photo('chorsu', 'Chorsu bozori, Toshkent', 'Базар Чорсу, Ташкент', 'Chorsu Bazaar, Tashkent', 'Dan Lundberg', 'CC BY-SA 2.0', commons('Chorsu Bazaar 20141003 Uzbekistan 0840 Tashkent (16257413122).jpg')),
  spices: photo('spices', 'Ziravor rastasi, Toshkent bozori', 'Ряды специй на базаре в Ташкенте', 'Spice stalls at a market in Tashkent', 'Henrik Moltke', 'CC BY 2.0', flickr('henrikmoltke/54014753')),
  kukeldash: photo('kukeldash', 'Ko‘kaldosh madrasasi, Toshkent', 'Медресе Кукельдаш, Ташкент', 'Kukeldash Madrasa, Tashkent', 'Bobyrr', 'CC BY-SA 4.0', commons('Madrasah Kukaldash (Tashkent) 12-07.JPG')),
  station: photo('station', 'Toshkent temiryo‘l vokzali', 'Железнодорожный вокзал Ташкента', 'Tashkent railway station', 'Jude Lee', 'CC BY 2.0', flickr('ichstyle/20114824841')),
  chimgan: photo('chimgan', 'Chimyon tog‘i, Toshkent viloyati', 'Гора Чимган, Ташкентская область', 'Mount Chimgan, Tashkent region', 'German Stimban', 'CC BY-SA 4.0', commons('Chimgan peak. View from Akshuran.JPG')),
  kokand: photo('kokand', 'Xudoyorxon saroyi, Qo‘qon', 'Дворец Худояр-хана, Коканд', 'Khudoyar Khan Palace, Kokand', 'upyernoz', 'CC BY 2.0', commons('Khudayar Khan Palace, Kokand (495578).jpg')),
  kokandCeiling: photo('kokand-ceiling', 'Xudoyorxon saroyining naqshinkor shifti, Qo‘qon', 'Расписной потолок дворца Худояр-хана, Коканд', 'Painted ceiling at Khudoyar Khan Palace, Kokand', 'upyernoz', 'CC BY 2.0', commons('Khudayar Khan Palace, Kokand (495598).jpg')),
  bibiKhanym: photo('bibi-khanym', 'Bibixonim masjidi, Samarqand', 'Мечеть Биби-Ханым, Самарканд', 'Bibi-Khanym Mosque, Samarkand', 'Fabio Achilli', 'CC BY 2.0', flickr('travelourplanet/6134515470')),
  shahiZinda: photo('shahi-zinda', 'Shohi Zinda gumbazlari, Samarqand', 'Купола Шахи-Зинды, Самарканд', 'Domes of Shah-i-Zinda, Samarkand', 'Fulvio Spada', 'CC BY-SA 2.0', commons('Shah-i-Zinda, Samarkand (4934062373).jpg')),
  gurEmir: photo('gur-emir', 'Go‘ri Amir maqbarasi, Samarqand', 'Мавзолей Гур-Эмир, Самарканд', 'Gur-e-Amir mausoleum, Samarkand', 'Adam Jones', 'CC BY-SA 2.0', commons('Exterior View through Portico of Gur-e-Amir Mausoleum - Samarkand - Uzbekistan (7488485246).jpg')),
  registan: photo('registan', 'Registon maydoni, Samarqand', 'Площадь Регистан, Самарканд', 'Registan Square, Samarkand', 'Aleksandr Zykov', 'CC BY-SA 2.0', commons('Registan, Samarkand (8612703365).jpg')),
  sherdor: photo('sherdor', 'Sherdor madrasasi hovlisi, Samarqand', 'Двор медресе Шердор, Самарканд', 'Courtyard of Sher-Dor Madrasa, Samarkand', 'Doris Ingeborg Lohse', 'CC BY-SA 4.0', commons('Nordostecke Innenhof Sher–Dor-Madrasa, Samarkand.jpg')),
  poiKalon: photo('poi-kalon', 'Minorai Kalon va masjid, Buxoro', 'Минарет и мечеть Калян, Бухара', 'Kalyan minaret and mosque, Bukhara', 'Jean-Pierre Dalbéra', 'CC BY 2.0', commons('Le minaret et la mosquée Kalon (Boukhara, Ouzbékistan) (5658826884).jpg')),
  ark: photo('ark', 'Ark qal’asi devoridan eski shahar, Buxoro', 'Старый город со стены крепости Арк, Бухара', 'The old city from the walls of the Ark, Bukhara', 'Adam Jones', 'CC BY-SA 2.0', commons('Crenellations of The Ark (Original Settlement) with View over Old City at Sunset - Bukhara - Uzbekistan (7515824136) (2).jpg')),
  lyabiHauz: photo('lyabi-hauz', 'Labi Hovuz maydoni, Buxoro', 'Площадь Ляби-Хауз, Бухара', 'Lyabi-Khauz square, Bukhara', 'LBM1948', 'CC BY-SA 4.0', commons('Bujará, Liab-i-Hauz 3.jpg')),
  samanid: photo('samanid', 'Somoniylar maqbarasi, Buxoro', 'Мавзолей Саманидов, Бухара', 'Samanid mausoleum, Bukhara', 'Hylgeriak, Blutgretchen', 'CC BY-SA 3.0', commons('Samanid mausoleum bukhara derivative2.jpg')),
  boloHauz: photo('bolo-hauz', 'Bolo Hovuz masjidi, Buxoro', 'Мечеть Боло-Хауз, Бухара', 'Bolo-Khauz Mosque, Bukhara', 'Jean-Pierre Dalbéra', 'CC BY 2.0', commons('La mosquée Bolo-Khaouz (Boukhara, Ouzbékistan) (5684790316).jpg')),
  khivaGate: photo('khiva-gate', 'Ota darvoza, Xiva', 'Ворота Ата-Дарваза, Хива', 'Ota Darvoza gate, Khiva', 'Jamolbek Kalandarov', 'CC BY-SA 4.0', commons('Ата дарваза.jpg')),
  kaltaMinor: photo('kalta-minor', 'Kalta Minor, Xiva', 'Кальта-Минор, Хива', 'Kalta Minor, Khiva', 'Davide Mauro', 'CC BY-SA 4.0', commons('Muhammad Amin Khan Madrasa.jpg')),
  islamKhodja: photo('islam-khodja', 'Islomxo‘ja minorasi va Pahlavon Mahmud maqbarasi, Xiva', 'Минарет Ислам-Ходжа и мавзолей Пахлаван-Махмуда, Хива', 'Islam Khodja minaret and Pahlavon Mahmud mausoleum, Khiva', 'Paul Munhoven', 'CC BY-SA 3.0', commons('Medersa et minaret de l\'imam Hoja.jpg')),
  khivaDusk: photo('khiva-dusk', 'Ichan Qal’a devorlari shom payti, Xiva', 'Стены Ичан-Калы в сумерках, Хива', 'The walls of Ichan Kala at dusk, Khiva', 'RyansWorld', 'CC BY-SA 3.0', commons('Khiva Fortress, Khiva, Uzbekistan.JPG')),
  jumaKhiva: photo('juma-khiva', 'Juma masjidining yog‘och ustunlari, Xiva', 'Деревянные колонны Джума-мечети, Хива', 'Wooden columns of the Juma Mosque, Khiva', 'Jean-Pierre Dalbéra', 'CC BY 2.0', commons('La mosquée Juma Masjid (Khiva, Ouzbékistan) (5587004464).jpg')),
  tashKhauli: photo('tash-khauli', 'Toshhovli saroyi ayvoni, Xiva', 'Айван дворца Таш-Хаули, Хива', 'An iwan at Tash Khauli Palace, Khiva', 'Jean-Pierre Dalbéra', 'CC BY 2.0', flickr('dalbera/5597531668')),
  khivaStall: photo('khiva-stall', 'Hunarmandlar rastasi, Xiva', 'Лавка ремесленников, Хива', 'A craft stall, Khiva', 'Jean-Pierre Dalbéra', 'CC BY 2.0', flickr('dalbera/5606332177')),
  yurts: photo('yurts', 'O‘tovlar tunda, Qizilqum', 'Юрты ночью, Кызылкум', 'Yurts at night, Kyzylkum desert', 'stefan_fotos', 'CC BY 2.0', flickr('31223088@N08/10100464923')),
  camels: photo('camels', 'Tuyada sayr, Qizilqum', 'Прогулка на верблюдах, Кызылкум', 'Riding camels in the Kyzylkum desert', 'stefan_fotos', 'CC BY 2.0', flickr('31223088@N08/10100443326')),
  moynaqShips: photo('moynaq-ships', 'Kemalar qabristoni, Mo‘ynoq', 'Кладбище кораблей, Муйнак', 'Ship graveyard, Moynaq', 'Arian Zwegers', 'CC BY 2.0', commons('Moynaq, Aral Sea (6226807306).jpg')),
  savitsky: photo('savitsky', 'Savitskiy muzeyi, Nukus', 'Музей Савицкого, Нукус', 'Savitsky Museum, Nukus', 'Martijn Munneke', 'CC BY 2.0', commons('Savitsky Museum in Nukus.jpg')),
  qizilQala: photo('qizil-qala', 'Qizil qal’a xarobasi, Qoraqalpog‘iston', 'Руины Кызыл-Калы, Каракалпакстан', 'Ruins of Qyzyl Qala, Karakalpakstan', 'Arian Zwegers', 'CC BY 2.0', flickr('azwegers/6226406239')),
  aksaray: photo('aksaray', 'Oqsaroy peshtoqlari, Shahrisabz', 'Порталы дворца Аксарай, Шахрисабз', 'The Ak-Saray gateway, Shahrisabz', 'stefan_fotos', 'CC BY 2.0', flickr('31223088@N08/10101084226')),
  timur: photo('timur', 'Amir Temur haykali, Shahrisabz', 'Памятник Амиру Темуру, Шахрисабз', 'Amir Temur monument, Shahrisabz', 'stefan_fotos', 'CC BY 2.0', flickr('31223088@N08/10101090746')),
  chimganSunset: photo('chimgan-sunset', 'Katta Chimyon quyosh botishida', 'Большой Чимган на закате', 'Greater Chimgan at sunset', 'vit5112', 'CC BY 3.0', commons('Большой Чимган на закате - panoramio.jpg')),
  desertSunset: photo('desert-sunset', 'Qizilqumda quyosh botishi', 'Закат в Кызылкумах', 'Sunset in the Kyzylkum desert', 'stefan_fotos', 'CC BY 2.0', flickr('31223088@N08/10100341164')),
  instruments: photo('instruments', 'Milliy cholg‘ular do‘koni, Toshkent', 'Лавка национальных инструментов, Ташкент', 'A shop of traditional instruments, Tashkent', 'w0zny', 'CC BY-SA 3.0', commons('Tashkent Chorsu bazaar IGP3163.jpg')),
  makhmud: photo('makhmud', 'Pahlavon Mahmud maqbarasi ichi, Xiva', 'Внутри мавзолея Пахлаван-Махмуда, Хива', 'Inside the Pahlavon Mahmud mausoleum, Khiva', 'Jean-Pierre Dalbéra', 'CC BY 2.0', flickr('dalbera/5587014228')),
  festival: photo('festival', '«Ipak va ziravorlar» festivali, Buxoro', 'Фестиваль «Шёлк и специи», Бухара', 'Silk and Spices festival, Bukhara', 'Arian Zwegers', 'CC BY 2.0', flickr('azwegers/6231864174')),
} satisfies Record<string, Photo>;
export type PhotoKey = keyof typeof PHOTOS;

/** The main picture of a place. Zaamin and Moynaq have no free photo yet, so they keep the drawing. */
export const COVER: Partial<Record<CityId, Photo>> = {
  tashkent: PHOTOS.hazratiImam,
  fergana: PHOTOS.kokand,
  samarkand: PHOTOS.bibiKhanym,
  nurata: PHOTOS.yurts,
  bukhara: PHOTOS.poiKalon,
  khiva: PHOTOS.khivaGate,
  muynak: PHOTOS.moynaqShips,
};

/** Pictures for the sights of a place, in the order of `sights` in cities.ts. */
export const SIGHT_PHOTOS: Record<CityId, (Photo | null)[]> = {
  tashkent: [PHOTOS.chorsu, PHOTOS.hazratiImam, null, null],
  fergana: [null, null, PHOTOS.kokandCeiling, null],
  zaamin: [],
  samarkand: [PHOTOS.registan, PHOTOS.shahiZinda, PHOTOS.gurEmir, PHOTOS.bibiKhanym],
  nurata: [PHOTOS.yurts, null, null],
  bukhara: [PHOTOS.poiKalon, PHOTOS.ark, PHOTOS.lyabiHauz, null],
  khiva: [PHOTOS.kaltaMinor, PHOTOS.jumaKhiva, PHOTOS.islamKhodja, PHOTOS.tashKhauli],
  muynak: [PHOTOS.moynaqShips, PHOTOS.savitsky, null],
};

/** More pictures of a place, shown with a caption. */
export const GALLERY: Partial<Record<CityId, Photo[]>> = {
  tashkent: [PHOTOS.spices, PHOTOS.kukeldash, PHOTOS.chimgan],
  samarkand: [PHOTOS.sherdor],
  nurata: [PHOTOS.camels],
  bukhara: [PHOTOS.boloHauz, PHOTOS.samanid],
  khiva: [PHOTOS.khivaDusk, PHOTOS.khivaStall],
  muynak: [PHOTOS.qizilQala],
};
