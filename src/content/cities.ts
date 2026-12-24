import type { L } from '../lib/i18n.ts';

export type CityId = 'tashkent' | 'fergana' | 'zaamin' | 'samarkand' | 'nurata' | 'bukhara' | 'khiva' | 'muynak';
export interface DayPlan { title: L; text: L }
export interface City {
  id: CityId;
  name: L;
  tagline: L;
  intro: L;
  when: L;
  nights: number;
  /** Entrance tickets per person for the main sights, USD. */
  tickets: number;
  sights: { name: L; note: L }[];
  food: L;
  days: DayPlan[];
}

/** Order is the order in which a route is travelled, east to west. */
export const CITIES: City[] = [
  {
    id: 'tashkent', nights: 1, tickets: 8,
    name: { uz: 'Toshkent', ru: 'Ташкент', en: 'Tashkent' },
    tagline: { uz: 'Bozor, metro va keng xiyobonlar', ru: 'Базары, метро и широкие бульвары', en: 'Bazaars, metro stations and wide boulevards' },
    intro: {
      uz: 'Poytaxt sayohatning boshlanish nuqtasi: xalqaro reyslar va tezyurar poyezdlar shu yerdan. 1966-yilgi zilziladan keyin qayta qurilgan shaharda sovet modernizmi eski mahallalar bilan yonma-yon turadi.',
      ru: 'Столица, с которой начинается поездка: сюда прилетают международные рейсы, отсюда уходят скоростные поезда. После землетрясения 1966 года город отстроили заново, и советский модернизм соседствует со старыми махаллями.',
      en: 'The capital is where most trips begin: international flights land here and the fast trains leave from here. Rebuilt after the 1966 earthquake, it sets Soviet modernism beside old mahalla neighbourhoods.',
    },
    when: { uz: 'Mart–may, sentyabr–noyabr', ru: 'Март–май, сентябрь–ноябрь', en: 'March–May, September–November' },
    sights: [
      { name: { uz: 'Chorsu bozori', ru: 'Базар Чорсу', en: 'Chorsu Bazaar' }, note: { uz: 'Moviy gumbaz ostida ziravor, non va quruq meva. Ertalab boring.', ru: 'Специи, лепёшки и сухофрукты под голубым куполом. Приходите утром.', en: 'Spices, bread and dried fruit under a blue dome. Go in the morning.' } },
      { name: { uz: 'Hazrati Imom majmuasi', ru: 'Комплекс Хазрати Имам', en: 'Hazrati Imam complex' }, note: { uz: 'Qadimiy Usmon Qur’oni saqlanadigan joy.', ru: 'Здесь хранится древний Коран Усмана.', en: 'Home of the ancient Uthman Quran.' } },
      { name: { uz: 'Toshkent metrosi', ru: 'Ташкентское метро', en: 'Tashkent metro' }, note: { uz: 'Har bekatning bezagi boshqacha. Kosmonavtlar va Alisher Navoiyni ko‘ring.', ru: 'У каждой станции свой облик. Посмотрите «Космонавтов» и «Алишера Навои».', en: 'Every station has its own design. See Kosmonavtlar and Alisher Navoi.' } },
      { name: { uz: 'Amaliy san’at muzeyi', ru: 'Музей прикладного искусства', en: 'Museum of Applied Arts' }, note: { uz: 'So‘zana, kulolchilik va yog‘och o‘ymakorligi bir uyda.', ru: 'Сюзане, керамика и резьба по дереву в одном доме.', en: 'Suzani, ceramics and wood carving in one house.' } },
    ],
    food: { uz: 'To‘y oshi, norin, issiq tandir non', ru: 'Свадебный плов, нарын, горячие лепёшки из тандыра', en: 'Wedding plov, naryn noodles, bread hot from the tandoor' },
    days: [
      { title: { uz: 'Eski shahar', ru: 'Старый город', en: 'The old town' }, text: { uz: 'Hazrati Imom majmuasi, Chorsu bozorida tushlik, keyin metro bekatlari bo‘ylab sayr.', ru: 'Комплекс Хазрати Имам, обед на базаре Чорсу, затем прогулка по станциям метро.', en: 'Hazrati Imam complex, lunch at Chorsu Bazaar, then a tour of the metro stations.' } },
      { title: { uz: 'Hunar va xiyobonlar', ru: 'Ремёсла и бульвары', en: 'Crafts and boulevards' }, text: { uz: 'Amaliy san’at muzeyi, Amir Temur xiyoboni, kechqurun Toshkent teleminorasi.', ru: 'Музей прикладного искусства, сквер Амира Темура, вечером Ташкентская телебашня.', en: 'Museum of Applied Arts, Amir Temur Square and the TV tower in the evening.' } },
    ],
  },
  {
    id: 'fergana', nights: 2, tickets: 5,
    name: { uz: 'Farg‘ona vodiysi', ru: 'Ферганская долина', en: 'Fergana Valley' },
    tagline: { uz: 'Rishton kulollari va Marg‘ilon atlasi', ru: 'Керамика Риштана и шёлк Маргилана', en: 'Rishtan ceramics and Margilan silk' },
    intro: {
      uz: 'Hunarmandlar vodiysi. Rishtonda ko‘k sir bilan bezalgan idishlar, Marg‘ilonda esa abr usulida bo‘yalgan atlas hamon qo‘lda tayyorlanadi.',
      ru: 'Долина мастеров. В Риштане расписывают посуду синей глазурью, а в Маргилане до сих пор вручную ткут шёлк с узором абр.',
      en: 'A valley of makers. Rishtan potters still paint dishes in blue glaze, and Margilan weavers still make abr-patterned silk by hand.',
    },
    when: { uz: 'Aprel–iyun, sentyabr–oktyabr', ru: 'Апрель–июнь, сентябрь–октябрь', en: 'April–June, September–October' },
    sights: [
      { name: { uz: 'Yodgorlik ipak fabrikasi', ru: 'Шёлковая фабрика «Ёдгорлик»', en: 'Yodgorlik silk factory' }, note: { uz: 'Pilladan tayyor matogacha butun jarayon. Oldindan yoziling.', ru: 'Весь путь от кокона до ткани. Лучше записаться заранее.', en: 'The whole process from cocoon to cloth. Book ahead.' } },
      { name: { uz: 'Rishton ustaxonalari', ru: 'Мастерские Риштана', en: 'Rishtan workshops' }, note: { uz: 'Kulol yonida o‘tirib, o‘zingiz ham idish bo‘yab ko‘ring.', ru: 'Можно сесть рядом с гончаром и расписать блюдо самому.', en: 'Sit beside a potter and paint a dish yourself.' } },
      { name: { uz: 'Xudoyorxon saroyi', ru: 'Дворец Худояр-хана', en: 'Khudoyar Khan Palace' }, note: { uz: 'Qo‘qon xonining rang-barang koshinli o‘rdasi.', ru: 'Дворец кокандского хана с многоцветными изразцами.', en: 'The Kokand khan’s residence, covered in many-coloured tiles.' } },
      { name: { uz: 'Qo‘qon Jome masjidi', ru: 'Джума-мечеть Коканда', en: 'Kokand Friday Mosque' }, note: { uz: '98 ta o‘yma yog‘och ustunli ayvon.', ru: 'Айван на 98 резных деревянных колоннах.', en: 'A hall held up by 98 carved wooden columns.' } },
    ],
    food: { uz: 'Farg‘ona oshi devzira guruchidan, Qo‘qon holvasi', ru: 'Ферганский плов из риса девзира, кокандская халва', en: 'Fergana plov made with devzira rice, Kokand halva' },
    days: [
      { title: { uz: 'Marg‘ilon va Rishton', ru: 'Маргилан и Риштан', en: 'Margilan and Rishtan' }, text: { uz: 'Ipak fabrikasi, tushdan keyin Rishtonda kulolchilik ustaxonasi.', ru: 'Шёлковая фабрика, после обеда гончарная мастерская в Риштане.', en: 'The silk factory, then an afternoon in a Rishtan pottery workshop.' } },
      { title: { uz: 'Qo‘qon', ru: 'Коканд', en: 'Kokand' }, text: { uz: 'Xudoyorxon saroyi, Jome masjidi va eski ko‘chalar.', ru: 'Дворец Худояр-хана, Джума-мечеть и старые улицы.', en: 'Khudoyar Khan Palace, the Friday Mosque and the old streets.' } },
    ],
  },
  {
    id: 'zaamin', nights: 1, tickets: 5,
    name: { uz: 'Zomin', ru: 'Заамин', en: 'Zaamin' },
    tagline: { uz: 'Archazor, salqin havo va tog‘ yo‘llari', ru: 'Арчовые леса, прохлада и горные тропы', en: 'Juniper forest, cool air and mountain trails' },
    intro: {
      uz: 'Jizzax viloyatidagi milliy bog‘: qari archalar, yaylovlar va daralar. Yozda tekislikdagi issiqdan qochish uchun eng yaxshi joylardan biri.',
      ru: 'Национальный парк в Джизакской области: старые арчи, луга и ущелья. Летом это одно из лучших мест, чтобы спрятаться от равнинной жары.',
      en: 'A national park in Jizzakh region with old junipers, meadows and gorges. In summer it is one of the best escapes from the heat of the plains.',
    },
    when: { uz: 'May–oktyabr', ru: 'Май–октябрь', en: 'May–October' },
    sights: [
      { name: { uz: 'Archa o‘rmonlari', ru: 'Арчовые леса', en: 'Juniper forests' }, note: { uz: 'Yengil piyoda yo‘llar oilaviy sayrga ham mos.', ru: 'Лёгкие тропы подойдут и для семьи.', en: 'Easy trails that also suit families.' } },
      { name: { uz: 'Osma ko‘prik', ru: 'Подвесной мост', en: 'Suspension bridge' }, note: { uz: 'Dara ustidan o‘tadigan piyodalar ko‘prigi.', ru: 'Пешеходный мост над ущельем.', en: 'A footbridge across the gorge.' } },
      { name: { uz: 'Suffa platosi', ru: 'Плато Суффа', en: 'Suffa plateau' }, note: { uz: 'Baland yaylov, tunda yulduzlar juda yorqin.', ru: 'Высокогорное плато с очень ярким звёздным небом.', en: 'A high plateau with very bright night skies.' } },
    ],
    food: { uz: 'Tandir go‘sht archa shoxi hidi bilan', ru: 'Тандыр-гушт с ароматом арчи', en: 'Tandoor lamb scented with juniper' },
    days: [
      { title: { uz: 'Tog‘ yo‘li', ru: 'Горная тропа', en: 'Up the trail' }, text: { uz: 'Archazor bo‘ylab piyoda sayr, osma ko‘prik, tog‘da tunash.', ru: 'Прогулка по арчовому лесу, подвесной мост, ночёвка в горах.', en: 'A walk through the junipers, the suspension bridge, a night in the mountains.' } },
      { title: { uz: 'Suffa platosi', ru: 'Плато Суффа', en: 'Suffa plateau' }, text: { uz: 'Platoga chiqish va qishloq uyida tushlik.', ru: 'Подъём на плато и обед в сельском доме.', en: 'A trip up to the plateau and lunch in a village home.' } },
    ],
  },
  {
    id: 'samarkand', nights: 2, tickets: 31,
    name: { uz: 'Samarqand', ru: 'Самарканд', en: 'Samarkand' },
    tagline: { uz: 'Registon va moviy gumbazlar', ru: 'Регистан и бирюзовые купола', en: 'The Registan and its turquoise domes' },
    intro: {
      uz: 'Amir Temur poytaxti. Uchta madrasa o‘rab turgan Registon maydoni, Shohi Zindaning koshinli yo‘lagi va Ulug‘bek rasadxonasi bir shaharda.',
      ru: 'Столица Амира Темура. Площадь Регистан с тремя медресе, изразцовая улица Шахи-Зинда и обсерватория Улугбека в одном городе.',
      en: 'Amir Temur’s capital. The Registan with its three madrasas, the tiled lane of Shah-i-Zinda and Ulugh Beg’s observatory are all in one city.',
    },
    when: { uz: 'Aprel–iyun, sentyabr–noyabr', ru: 'Апрель–июнь, сентябрь–ноябрь', en: 'April–June, September–November' },
    sights: [
      { name: { uz: 'Registon', ru: 'Регистан', en: 'The Registan' }, note: { uz: 'Kunduzi ichini ko‘ring, kechqurun yoritilgan holda qayting.', ru: 'Днём осмотрите изнутри, вечером вернитесь ради подсветки.', en: 'See the interiors by day and come back when it is lit at night.' } },
      { name: { uz: 'Shohi Zinda', ru: 'Шахи-Зинда', en: 'Shah-i-Zinda' }, note: { uz: 'Eng nozik koshinlar shu maqbaralar qatorida.', ru: 'Самые тонкие изразцы города, целая улица мавзолеев.', en: 'A lane of mausoleums with the city’s finest tilework.' } },
      { name: { uz: 'Go‘ri Amir', ru: 'Гур-Эмир', en: 'Gur-e-Amir' }, note: { uz: 'Amir Temur maqbarasi, qovurg‘ali moviy gumbaz.', ru: 'Мавзолей Амира Темура с ребристым куполом.', en: 'Amir Temur’s mausoleum under a ribbed dome.' } },
      { name: { uz: 'Bibixonim va Siyob bozori', ru: 'Биби-Ханым и Сиабский базар', en: 'Bibi-Khanym and Siab Bazaar' }, note: { uz: 'Masjiddan chiqib, to‘g‘ri bozorga: non va holva.', ru: 'Из мечети сразу на базар за лепёшками и халвой.', en: 'Walk from the mosque straight into the bazaar for bread and halva.' } },
    ],
    food: { uz: 'Qatlamli Samarqand oshi, Samarqand noni', ru: 'Самаркандский плов слоями, самаркандская лепёшка', en: 'Layered Samarkand plov, Samarkand bread' },
    days: [
      { title: { uz: 'Registon va Go‘ri Amir', ru: 'Регистан и Гур-Эмир', en: 'The Registan and Gur-e-Amir' }, text: { uz: 'Go‘ri Amir maqbarasi, Registon madrasalari, kechqurun yoritilgan maydon.', ru: 'Мавзолей Гур-Эмир, медресе Регистана, вечером площадь с подсветкой.', en: 'Gur-e-Amir, the madrasas of the Registan, then the square lit up at night.' } },
      { title: { uz: 'Shohi Zinda va Ulug‘bek', ru: 'Шахи-Зинда и Улугбек', en: 'Shah-i-Zinda and Ulugh Beg' }, text: { uz: 'Ertalab Shohi Zinda, Bibixonim va Siyob bozori, tushdan keyin Ulug‘bek rasadxonasi.', ru: 'Утром Шахи-Зинда, Биби-Ханым и Сиабский базар, днём обсерватория Улугбека.', en: 'Shah-i-Zinda in the morning, Bibi-Khanym and Siab Bazaar, then the observatory.' } },
      { title: { uz: 'Konigil qog‘ozi', ru: 'Бумага Конигила', en: 'Konigil paper' }, text: { uz: 'Konigil qishlog‘ida tut po‘stlog‘idan qog‘oz tayyorlash ustaxonasi.', ru: 'Мастерская в селе Конигил, где делают бумагу из коры шелковицы.', en: 'The Konigil village workshop that makes paper from mulberry bark.' } },
    ],
  },
  {
    id: 'nurata', nights: 1, tickets: 5,
    name: { uz: 'Nurota va Aydarko‘l', ru: 'Нурата и Айдаркуль', en: 'Nurata and Aydarkul' },
    tagline: { uz: 'Qizilqumda o‘tov va yulduzli tun', ru: 'Юрта в Кызылкумах и звёздная ночь', en: 'A yurt in the Kyzylkum and a night of stars' },
    intro: {
      uz: 'Samarqand bilan Buxoro orasidagi cho‘l bekati. O‘tovda tunaysiz, tuyada sayr qilasiz, ertalab Aydarko‘l bo‘yiga borasiz.',
      ru: 'Остановка в пустыне между Самаркандом и Бухарой: ночь в юрте, прогулка на верблюде и утро на берегу Айдаркуля.',
      en: 'A desert stop between Samarkand and Bukhara: a night in a yurt, a camel ride and a morning by Lake Aydarkul.',
    },
    when: { uz: 'Aprel–iyun, sentyabr–oktyabr', ru: 'Апрель–июнь, сентябрь–октябрь', en: 'April–June, September–October' },
    sights: [
      { name: { uz: 'O‘tov lageri', ru: 'Юрточный лагерь', en: 'Yurt camp' }, note: { uz: 'Kechki ovqat va gulxan odatda narxga kiradi.', ru: 'Ужин и костёр обычно входят в цену.', en: 'Dinner and a campfire are usually included.' } },
      { name: { uz: 'Aydarko‘l', ru: 'Озеро Айдаркуль', en: 'Lake Aydarkul' }, note: { uz: 'Cho‘l o‘rtasidagi katta ko‘l. Issiq oylarda cho‘milsa bo‘ladi.', ru: 'Большое озеро посреди пустыни. В тёплые месяцы можно купаться.', en: 'A large lake in the desert. You can swim in the warm months.' } },
      { name: { uz: 'Nurota chashmasi', ru: 'Источник Нураты', en: 'Nurata spring' }, note: { uz: 'Muqaddas hisoblangan buloq va uning ustidagi qal’a xarobasi.', ru: 'Почитаемый источник и руины крепости над ним.', en: 'A revered spring with the ruins of a fortress above it.' } },
    ],
    food: { uz: 'Qozonda pishgan go‘sht, qatiq, cho‘l choyi', ru: 'Мясо из казана, катык, чай в пустыне', en: 'Meat from the kazan, sour milk, tea in the desert' },
    days: [
      { title: { uz: 'Cho‘lga yo‘l', ru: 'Дорога в пустыню', en: 'Into the desert' }, text: { uz: 'Nurota chashmasi, tuyada sayr, gulxan yonida kechki ovqat va o‘tovda tunash.', ru: 'Источник Нураты, прогулка на верблюде, ужин у костра и ночь в юрте.', en: 'Nurata spring, a camel ride, dinner by the fire and a night in a yurt.' } },
      { title: { uz: 'Aydarko‘l', ru: 'Айдаркуль', en: 'Aydarkul' }, text: { uz: 'Ko‘l bo‘yida dam olish yoki Nurota tog‘ qishloqlarida sayr.', ru: 'Отдых у озера или прогулка по горным сёлам Нураты.', en: 'Time by the lake, or a walk in the Nuratau mountain villages.' } },
    ],
  },
  {
    id: 'bukhara', nights: 2, tickets: 7,
    name: { uz: 'Buxoro', ru: 'Бухара', en: 'Bukhara' },
    tagline: { uz: 'Minorai Kalon va savdo toqlari', ru: 'Минарет Калян и торговые купола', en: 'The Kalyan minaret and trading domes' },
    intro: {
      uz: 'Eski shaharni boshdan oxir piyoda aylanasiz. Minorai Kalon, Ark qal’asi va usti yopiq savdo toqlari bir-biridan bir necha daqiqalik yo‘lda.',
      ru: 'Старый город легко обойти пешком. Минарет Калян, крепость Арк и крытые торговые купола стоят в нескольких минутах друг от друга.',
      en: 'You can cross the whole old town on foot. The Kalyan minaret, the Ark fortress and the covered trading domes are minutes apart.',
    },
    when: { uz: 'Mart–may, sentyabr–noyabr', ru: 'Март–май, сентябрь–ноябрь', en: 'March–May, September–November' },
    sights: [
      { name: { uz: 'Poyi Kalon', ru: 'Пои-Калян', en: 'Po-i-Kalyan' }, note: { uz: 'Minora, masjid va madrasa. Quyosh botishida eng chiroyli.', ru: 'Минарет, мечеть и медресе. Красивее всего на закате.', en: 'Minaret, mosque and madrasa. Best at sunset.' } },
      { name: { uz: 'Ark qal’asi', ru: 'Крепость Арк', en: 'The Ark' }, note: { uz: 'Buxoro amirlarining qarorgohi.', ru: 'Резиденция бухарских эмиров.', en: 'Residence of the emirs of Bukhara.' } },
      { name: { uz: 'Labi Hovuz', ru: 'Ляби-Хауз', en: 'Lyabi-Khauz' }, note: { uz: 'Qari tutlar soyasidagi hovuz bo‘yida choy.', ru: 'Чай у пруда в тени старых шелковиц.', en: 'Tea by the pool under old mulberry trees.' } },
      { name: { uz: 'Chor Minor', ru: 'Чор-Минор', en: 'Chor Minor' }, note: { uz: 'To‘rt minorali kichkina darvozaxona, mahalla ichida.', ru: 'Небольшая постройка с четырьмя башнями в глубине махалли.', en: 'A small gatehouse with four towers, hidden in a neighbourhood.' } },
    ],
    food: { uz: 'Oshi sofi, G‘ijduvon kabobi', ru: 'Оши-софи, гиждуванский шашлык', en: 'Oshi sofi plov, Gijduvan kebab' },
    days: [
      { title: { uz: 'Eski shahar', ru: 'Старый город', en: 'The old town' }, text: { uz: 'Labi Hovuz, savdo toqlari, quyosh botishida Poyi Kalon.', ru: 'Ляби-Хауз, торговые купола, на закате Пои-Калян.', en: 'Lyabi-Khauz, the trading domes, and Po-i-Kalyan at sunset.' } },
      { title: { uz: 'Ark va Somoniylar', ru: 'Арк и Саманиды', en: 'The Ark and the Samanids' }, text: { uz: 'Ark qal’asi, Somoniylar maqbarasi, Chor Minor.', ru: 'Крепость Арк, мавзолей Саманидов, Чор-Минор.', en: 'The Ark, the Samanid mausoleum and Chor Minor.' } },
      { title: { uz: 'Shahar tashqarisi', ru: 'За городом', en: 'Outside the city' }, text: { uz: 'Sitorai Mohi Xosa saroyi va Bahouddin Naqshband majmuasi.', ru: 'Дворец Ситораи Мохи-Хоса и комплекс Бахауддина Накшбанда.', en: 'Sitorai Mohi Khosa palace and the Bahauddin Naqshband complex.' } },
    ],
  },
  {
    id: 'khiva', nights: 2, tickets: 35,
    name: { uz: 'Xiva', ru: 'Хива', en: 'Khiva' },
    tagline: { uz: 'Ichan qal’a devorlari ichida', ru: 'Внутри стен Ичан-Калы', en: 'Inside the walls of Itchan Kala' },
    intro: {
      uz: 'Paxsa devor bilan o‘ralgan butun boshli shahar. Tunda qal’a ichida qoling: kunduzgi mehmonlar ketgach, ko‘chalar jimib qoladi.',
      ru: 'Целый город внутри глинобитных стен. Останьтесь на ночь внутри крепости: когда дневные гости уезжают, улицы затихают.',
      en: 'A whole town inside mud-brick walls. Stay the night inside the fortress: once day visitors leave, the streets go quiet.',
    },
    when: { uz: 'Aprel–may, sentyabr–oktyabr', ru: 'Апрель–май, сентябрь–октябрь', en: 'April–May, September–October' },
    sights: [
      { name: { uz: 'Kalta Minor', ru: 'Кальта-Минор', en: 'Kalta Minor' }, note: { uz: 'Oxirigacha qurilmagan, butunlay koshinli minora.', ru: 'Недостроенный минарет, целиком покрытый изразцами.', en: 'An unfinished minaret covered entirely in tiles.' } },
      { name: { uz: 'Juma masjidi', ru: 'Джума-мечеть', en: 'Juma Mosque' }, note: { uz: 'Yuzlab o‘yma yog‘och ustun, yarim qorong‘i zal.', ru: 'Полутёмный зал с сотнями резных колонн.', en: 'A dim hall with hundreds of carved wooden columns.' } },
      { name: { uz: 'Islomxo‘ja minorasi', ru: 'Минарет Ислам-Ходжа', en: 'Islam Khodja minaret' }, note: { uz: 'Shaharning eng baland nuqtasi, tepasiga chiqsa bo‘ladi.', ru: 'Самая высокая точка города, можно подняться наверх.', en: 'The highest point in town, and you can climb it.' } },
      { name: { uz: 'Toshhovli saroyi', ru: 'Дворец Таш-Хаули', en: 'Tash Khauli Palace' }, note: { uz: 'Xon haramining ko‘k-oq koshinli hovlisi.', ru: 'Двор ханского гарема в сине-белых изразцах.', en: 'The khan’s harem courtyard in blue and white tile.' } },
    ],
    food: { uz: 'Shivit oshi, tuxum barak', ru: 'Шивит-оши, тухум-барак', en: 'Shivit oshi dill noodles, tuhum barak dumplings' },
    days: [
      { title: { uz: 'Ichan qal’a', ru: 'Ичан-Кала', en: 'Itchan Kala' }, text: { uz: 'Kalta Minor, Ko‘hna Ark, Juma masjidi, quyosh botishida qal’a devori.', ru: 'Кальта-Минор, Куня-Арк, Джума-мечеть, на закате крепостная стена.', en: 'Kalta Minor, Kuhna Ark, the Juma Mosque and the city wall at sunset.' } },
      { title: { uz: 'Saroy va hunarmandlar', ru: 'Дворец и мастера', en: 'Palace and craftspeople' }, text: { uz: 'Toshhovli saroyi, Islomxo‘ja minorasi, yog‘och o‘ymakorlari ustaxonasi.', ru: 'Дворец Таш-Хаули, минарет Ислам-Ходжа, мастерская резчиков по дереву.', en: 'Tash Khauli Palace, the Islam Khodja minaret and a wood-carving workshop.' } },
      { title: { uz: 'Xorazm qal’alari', ru: 'Крепости Хорезма', en: 'Fortresses of Khorezm' }, text: { uz: 'Cho‘ldagi qadimiy Ayozqal’a va Tuproqqal’aga bir kunlik sayohat.', ru: 'Поездка на день к древним крепостям Аяз-Кала и Топрак-Кала.', en: 'A day trip to the ancient desert fortresses of Ayaz Kala and Toprak Kala.' } },
    ],
  },
  {
    id: 'muynak', nights: 1, tickets: 3,
    name: { uz: 'Mo‘ynoq', ru: 'Муйнак', en: 'Moynaq' },
    tagline: { uz: 'Orol dengizi ketgan joydagi kemalar', ru: 'Корабли там, где было Аральское море', en: 'Ships where the Aral Sea used to be' },
    intro: {
      uz: 'Bir paytlar baliqchilar porti edi, hozir kemalar qumda turibdi. Yo‘l uzoq, lekin Nukusdagi Savitskiy muzeyi bilan birga bu safar esda qoladi.',
      ru: 'Когда-то рыбацкий порт, теперь корабли стоят на песке. Дорога долгая, но вместе с музеем Савицкого в Нукусе эту поездку не забыть.',
      en: 'Once a fishing port, now its ships stand in sand. The road is long, but paired with the Savitsky Museum in Nukus the trip is hard to forget.',
    },
    when: { uz: 'Aprel–may, sentyabr–oktyabr', ru: 'Апрель–май, сентябрь–октябрь', en: 'April–May, September–October' },
    sights: [
      { name: { uz: 'Kemalar qabristoni', ru: 'Кладбище кораблей', en: 'Ship graveyard' }, note: { uz: 'Zanglagan baliqchi kemalari sobiq dengiz tubida.', ru: 'Ржавые рыболовные суда на бывшем морском дне.', en: 'Rusting fishing boats on the former seabed.' } },
      { name: { uz: 'Savitskiy muzeyi', ru: 'Музей Савицкого', en: 'Savitsky Museum' }, note: { uz: 'Nukusda, yo‘l ustida. Taqiqlangan avangard rasmlari to‘plami.', ru: 'В Нукусе, по дороге. Собрание запрещённого авангарда.', en: 'In Nukus, on the way. A collection of once-banned avant-garde art.' } },
      { name: { uz: 'Orol qirg‘og‘i', ru: 'Берег Арала', en: 'The Aral shore' }, note: { uz: 'Faqat yo‘l tanlamas mashina va mahalliy haydovchi bilan.', ru: 'Только на внедорожнике и с местным водителем.', en: 'Only by 4WD with a local driver.' } },
    ],
    food: { uz: 'Qovurilgan baliq, qoraqalpoqcha go‘shtli beshbarmoq', ru: 'Жареная рыба, каракалпакский бешбармак', en: 'Fried fish, Karakalpak beshbarmak' },
    days: [
      { title: { uz: 'Nukus orqali Mo‘ynoqqa', ru: 'Через Нукус в Муйнак', en: 'Through Nukus to Moynaq' }, text: { uz: 'Yo‘lda Savitskiy muzeyi, quyosh botishida kemalar qabristoni.', ru: 'По дороге музей Савицкого, на закате кладбище кораблей.', en: 'The Savitsky Museum on the way, the ship graveyard at sunset.' } },
      { title: { uz: 'Orol qirg‘og‘i', ru: 'Берег Арала', en: 'The Aral shore' }, text: { uz: 'Yo‘l tanlamas mashinada dengizning hozirgi qirg‘og‘iga borish.', ru: 'На внедорожнике к нынешнему берегу моря.', en: 'By 4WD to the present shoreline.' } },
    ],
  },
];

export const CITY_IDS = CITIES.map((c) => c.id);
export const cityById = (id: string) => CITIES.find((c) => c.id === id);
