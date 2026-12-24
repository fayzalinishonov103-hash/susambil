import { useState, type FormEvent, type ReactNode } from 'react';
import { A, Field, Head, Icon, Notice, Picture } from '../components/ui.tsx';
import { ContactLines } from '../components/ContactLines.tsx';
import { KIND } from '../content/labels.ts';
import { PHOTOS, photoUrl, type Photo } from '../content/photos.ts';
import { UZS_PER_USD } from '../lib/plan.ts';
import { getApi, isDemo } from '../lib/data/index.ts';
import type { Kind } from '../lib/data/types.ts';
import { useData, useQuery, useStore } from '../lib/store.tsx';

const Prose = ({ rows }: { rows: [string, ReactNode][] }) => <div className="wrap py-2 md:py-10">{rows.map(([h, body]) => <section key={h} className="grid gap-3 border-b border-line py-5 last:border-0 md:py-8 md:grid-cols-[1fr_2fr] md:gap-12"><h2 className="text-xl! md:text-2xl!">{h}</h2><div className="grid max-w-[65ch] gap-3 md:text-lg">{body}</div></section>)}</div>;

export function About() {
  const { t } = useStore();
  const compare: [string, string, string][] = [
    [t('Qidiruv', 'Поиск', 'Searching'), t('Har xizmat uchun boshqa sayt', 'Отдельный сайт на каждую услугу', 'A different site for every service'), t('Hammasi bitta qidiruvda', 'Всё в одном поиске', 'One search for everything')],
    [t('Reja', 'План', 'Planning'), t('Jadvalni o‘zingiz tuzasiz', 'Расписание собираете сами', 'You build the schedule yourself'), t('Kunma-kun reja avtomatik tuziladi', 'План по дням составляется сам', 'A day-by-day plan is built for you')],
    [t('Byudjet', 'Бюджет', 'Budget'), t('Xarajat oxirida ma’lum bo‘ladi', 'Сумма видна только в конце', 'You find the total at the end'), t('Umumiy hisob boshidan ko‘rinadi', 'Общая сумма видна сразу', 'You see the total from the start')],
    [t('Mahalliy xizmatlar', 'Местные услуги', 'Local services'), t('Qishloq uylari va ustalarni topish qiyin', 'Сельские дома и мастеров найти трудно', 'Village homes and craftspeople are hard to find'), t('Hidden Uzbekistan bo‘limida bir joyda', 'Собраны в разделе «Скрытый Узбекистан»', 'Gathered in Hidden Uzbekistan')],
  ];
  return (
    <>
      <Head title={t('Biz haqimizda', 'О нас', 'About us')} lead={t('SUSAMBIL O‘zbekiston bo‘ylab sayohatni bitta joyda rejalash va bron qilish uchun yaratilgan.', 'SUSAMBIL создан, чтобы планировать и бронировать поездку по Узбекистану в одном месте.', 'SUSAMBIL exists so a trip around Uzbekistan can be planned and booked in one place.')} />
      <div className="wrap grid gap-6 py-6 md:gap-10 md:py-16 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div className="gate mx-auto aspect-[4/5] w-full max-w-52 md:max-w-md"><Picture photo="tashKhauli" sizes="28rem" /></div>
        <div className="grid gap-3 md:gap-5 md:text-lg">
          <h2>{t('Safar uch xil saytdan emas, bitta fikrdan boshlansin', 'Поездка должна начинаться с идеи, а не с десятка вкладок', 'A trip should start with an idea, not ten open tabs')}</h2>
          <p>{t('Poyezd bir saytda, mehmonxona boshqasida, gidning raqami esa tanishning tanishida. Biz bularni bitta rejaga yig‘amiz: marshrut, transport, turar joy, gid va tajribalar.', 'Поезд на одном сайте, отель на другом, а номер гида у знакомого знакомых. Мы собираем всё в один план: маршрут, транспорт, жильё, гид и впечатления.', 'The train is on one site, the hotel on another, and the guide’s number is with a friend of a friend. We bring it into one plan: route, transport, stay, guide and experiences.')}</p>
          <p>{t('Katta shaharlar bilan birga kichik qishloqlar, oilaviy uylar va ustaxonalar ham ko‘rinsin deymiz. Hidden Uzbekistan bo‘limi shuning uchun bor.', 'Мы хотим, чтобы рядом с большими городами были видны сёла, семейные дома и мастерские. Для этого есть раздел Hidden Uzbekistan.', 'We want small villages, family homes and workshops to be as visible as the big cities. That is why Hidden Uzbekistan exists.')}</p>
        </div>
      </div>
      <section className="wrap pb-10 md:pb-20">
        <h2 className="max-w-[22ch]">{t('Nega bitta platforma qulay', 'Почему удобнее на одной платформе', 'Why one platform is easier')}</h2>
        <div className="mt-5 md:mt-8">
          <table className="w-full text-left max-sm:text-[0.9rem]">
            <thead><tr className="border-b-2 border-pine"><td /><th scope="col" className="p-2 font-medium text-mute sm:p-3">{t('Alohida saytlar', 'Отдельные сайты', 'Separate sites')}</th><th scope="col" className="bg-pine-soft p-2 font-display sm:p-3 text-xl font-normal text-pine">SUSAMBIL</th></tr></thead>
            <tbody>{compare.map(([a, b, c]) => <tr key={a} className="border-b border-line"><th scope="row" className="py-4 pr-3 font-medium">{a}</th><td className="p-2 text-mute sm:p-3">{b}</td><td className="bg-pine-soft p-2 font-medium sm:p-3">{c}</td></tr>)}</tbody>
          </table>
        </div>
      </section>
      <section className="bg-sand-soft py-8 md:py-16"><div className="wrap"><h2>{t('Nimaga amal qilamiz', 'Чего мы придерживаемся', 'What we hold to')}</h2><ul className="mt-4 grid gap-5 md:mt-6 md:grid-cols-3 md:gap-8">{[
        [t('Ochiq narx', 'Открытые цены', 'Open prices'), t('Taxminiy narxni taxminiy deb yozamiz. Yakuniy narx tasdiqdan oldin ko‘rinadi.', 'Ориентировочную цену так и называем. Итоговую видно до подтверждения.', 'We call an estimate an estimate. You see the final price before anything is confirmed.')],
        [t('Haqiqiy sharhlar', 'Настоящие отзывы', 'Real reviews'), t('Sharhni faqat safari yakunlangan mehmon yozadi.', 'Отзыв пишет только гость, чья поездка завершилась.', 'Only guests whose trip is complete can write a review.')],
        [t('Mahalliy foyda', 'Польза на местах', 'Local benefit'), t('Oilaviy uylar, ustalar va mahalliy gidlar katta mehmonxonalar bilan teng ko‘rinadi.', 'Семейные дома, мастера и местные гиды видны наравне с крупными отелями.', 'Family homes, craftspeople and local guides appear alongside large hotels.')],
      ].map(([h, p]) => <li key={h}><h3>{h}</h3><p className="mt-2">{p}</p></li>)}</ul></div></section>
      <div className="wrap flex flex-wrap items-center justify-between gap-5 py-9 md:py-14"><p className="max-w-[26ch] font-display text-3xl md:text-3xl">{t('SUSAMBIL: O‘zbekistonni kashf etish uchun hammasi bir joyda.', 'SUSAMBIL: всё, чтобы открыть Узбекистан, в одном месте.', 'SUSAMBIL: Everything you need to discover Uzbekistan, in one place.')}</p><A to="/contact/" className="btn btn-pine">{t('Bog‘lanish', 'Связаться', 'Get in touch')}</A></div>
    </>
  );
}

export function Contact() {
  const { t, explain, settings } = useStore();
  const wanted = useQuery()[0].get('topic') ?? '';
  const [state, setState] = useState<'' | 'busy' | 'sent'>('');
  const [error, setError] = useState('');
  const topics: [string, string][] = [['question', t('Savol', 'Вопрос', 'Question')], ['booking', t('Bron bo‘yicha', 'По брони', 'About a booking')], ['premium', t('Premium reja', 'Премиум-план', 'Premium plan')], ['ads', t('Reklama va hamkorlik', 'Реклама и партнёрство', 'Advertising and partnership')]];
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState('busy'); setError('');
    try { await (await getApi()).sendMessage({ name: String(f.get('name')), contact: String(f.get('contact')), topic: String(f.get('topic')), text: String(f.get('text')) }); setState('sent'); } catch (err) { setError(explain(err)); setState(''); }
  };
  return (
    <>
      <Head title={t('Aloqa', 'Контакты', 'Contact')} lead={t('Savol, taklif yoki maxsus safar haqida yozing.', 'Напишите вопрос, предложение или идею особенной поездки.', 'Write to us with a question, an idea or a special trip.')} />
      <div className="wrap grid gap-6 py-5 md:gap-12 md:py-14 lg:grid-cols-[1.4fr_1fr]">
        {state === 'sent' ? <div><Notice>{isDemo ? t('Demo: xabar shu brauzerda saqlandi, uni admin kabinetida ko‘rasiz. Hech kimga yuborilmadi.', 'Демо: сообщение сохранено в этом браузере и видно в кабинете администратора. Никому не отправлено.', 'Demo: the message is saved in this browser and shows in the admin dashboard. It was sent to nobody.') : t('Xabaringiz yetib keldi. Qoldirgan manzilingizga javob beramiz.', 'Сообщение получено. Ответим по указанному контакту.', 'Your message has arrived. We will reply to the contact you left.')}</Notice></div> : (
          <form key={wanted} className="grid gap-5 sm:grid-cols-2" onSubmit={(e) => void send(e)}>
            <Field label={t('Ismingiz', 'Ваше имя', 'Your name')} name="name" required maxLength={100} autoComplete="name" />
            <Field label={t('Telefon, email yoki Telegram', 'Телефон, email или Telegram', 'Phone, email or Telegram')} name="contact" required minLength={3} maxLength={100} />
            <label className="field sm:col-span-2">{t('Mavzu', 'Тема', 'Topic')}<select name="topic" defaultValue={wanted || 'question'}>{topics.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>
            <label className="field sm:col-span-2">{t('Xabar', 'Сообщение', 'Message')}<textarea name="text" rows={6} required maxLength={3000} /></label>
            {error && <div className="sm:col-span-2"><Notice bad>{error}</Notice></div>}
            <button className="btn btn-pine justify-self-start" disabled={state === 'busy'}>{t('Yuborish', 'Отправить', 'Send')}</button>
          </form>
        )}
        <aside className="grid gap-8 rounded-2xl bg-sand-soft p-6 lg:self-start">{Object.values(settings.contact).some(Boolean) && <div><h2 className="text-2xl!">{t('To‘g‘ridan-to‘g‘ri', 'Напрямую', 'Direct')}</h2><ContactLines className="mt-3" /></div>}<div><h2 className="text-2xl!">{t('Safarda yordam kerakmi', 'Нужна помощь в поездке', 'Need help on the road')}</h2><Phones /></div></aside>
      </div>
    </>
  );
}
const Phones = () => {
  const { t } = useStore();
  return <ul className="mt-2 grid gap-2">{[['112', t('Favqulodda holatlar', 'Экстренная помощь', 'Emergencies')], ['1173', t('Turizm politsiyasi, kecha-kunduz', 'Туристическая полиция, круглосуточно', 'Tourist police, day and night')], ['103', t('Tez yordam', 'Скорая помощь', 'Ambulance')]].map(([n, name]) => <li key={n}><a href={`tel:${n}`} className="mr-3 inline-block min-w-14 font-display text-3xl text-pine">{n}</a>{name}</li>)}</ul>;
};

export function Partners() {
  const { t, tx, user, explain } = useStore();
  const mine = useData((api) => (user ? api.myPartner() : Promise.resolve(null)), [user?.id]);
  const [error, setError] = useState('');
  const apply = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setError('');
    try { await (await getApi()).applyPartner({ company: String(f.get('company')), kind: f.get('kind') as Kind, phone: String(f.get('phone')), about: String(f.get('about')) }); mine.reload(); } catch (err) { setError(explain(err)); }
  };
  const ways: [string, string][] = [
    [t('Mehmonxona va uylar', 'Отели и дома', 'Hotels and homes'), t('Xonalaringizni qo‘shing, so‘rovlarni o‘zingiz tasdiqlang.', 'Добавьте номера и сами подтверждайте заявки.', 'List your rooms and confirm requests yourself.')],
    [t('Transport', 'Транспорт', 'Transport'), t('Taksi, transfer va ijara avtoparklari uchun.', 'Для такси, трансфера и проката.', 'For taxis, transfers and rental fleets.')],
    [t('Gid va turlar', 'Гиды и туры', 'Guides and tours'), t('Til, narx va dasturingizni ko‘rsating, sharh yig‘ing.', 'Покажите языки, цену и программу, собирайте отзывы.', 'Show your languages, price and programme, and collect reviews.')],
    [t('Tavsiya etilgan joy', 'Рекомендуемое место', 'Featured placement'), t('Taklifingiz bosh sahifada «Tavsiya» belgisi bilan chiqadi.', 'Ваше предложение появится на главной с пометкой «Рекомендуем».', 'Your offer appears on the home page, marked as featured.')],
  ];
  return (
    <>
      <Head title={t('Hamkorlar uchun', 'Партнёрам', 'For partners')} lead={t('Mehmonxona, transport, tur, ustaxona yoki gid xizmatingizni sayohatchilarga ko‘rsating.', 'Покажите путешественникам свой отель, транспорт, тур, мастерскую или услуги гида.', 'Show travellers your hotel, transport, tour, workshop or guiding.')} />
      <div className="wrap grid gap-8 py-5 md:gap-14 md:py-14">
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-8">{ways.map(([h, p]) => <li key={h} className="border-t border-line pt-4"><h2 className="text-xl! md:text-xl!">{h}</h2><p className="mt-1 max-md:text-[0.95rem] max-md:leading-snug md:mt-2">{p}</p></li>)}</ul>
        <section className="grid gap-10 lg:grid-cols-2">
          <div><h2>{t('Qanday ishlaydi', 'Как это работает', 'How it works')}</h2><ol className="mt-4 grid gap-3 md:gap-4 md:text-lg">{[t('Ariza qoldirasiz, administrator tekshiradi.', 'Вы оставляете заявку, администратор её проверяет.', 'You apply and an administrator checks it.'), t('Kabinetda xizmatlaringizni qo‘shasiz.', 'В кабинете добавляете свои услуги.', 'You add your services in the partner dashboard.'), t('So‘rov keladi: narxni belgilab tasdiqlaysiz yoki rad etasiz.', 'Приходит заявка: указываете цену и подтверждаете или отклоняете.', 'A request arrives: set the price and confirm, or decline.'), t('Komissiya faqat bajarilgan bronlardan hisoblanadi, foizi kabinetda ko‘rinadi.', 'Комиссия считается только с выполненных броней, процент виден в кабинете.', 'Commission applies only to completed bookings, and the rate is shown in your dashboard.')].map((x, i) => <li key={i} className="flex gap-4"><span className="grid size-9 flex-none place-items-center rounded-full bg-pine font-medium text-white">{i + 1}</span>{x}</li>)}</ol></div>
          <div className="rounded-2xl bg-sand-soft p-4 md:p-8"><h2 className="text-2xl!">{t('Ariza', 'Заявка', 'Apply')}</h2>
            {!user ? <><p className="my-4">{t('Ariza qoldirish uchun avval hisob oching.', 'Чтобы подать заявку, сначала создайте аккаунт.', 'Create an account first, then apply.')}</p><A to="/login/?next=/partners/&mode=register" className="btn btn-pine">{t('Ro‘yxatdan o‘tish', 'Зарегистрироваться', 'Register')}</A></>
              : user.role !== 'traveller' ? <><p className="my-4">{t('Siz allaqachon kabinetga egasiz.', 'У вас уже есть кабинет.', 'You already have a dashboard.')}</p><A to={user.role === 'admin' ? '/admin/' : '/partner/'} className="btn btn-pine">{t('Kabinetni ochish', 'Открыть кабинет', 'Open dashboard')}</A></>
              : mine.data ? <div className="mt-4"><Notice>{mine.data.status === 'rejected' ? t('Arizangiz rad etilgan. Savol bo‘lsa, bizga yozing.', 'Заявка отклонена. Если есть вопросы, напишите нам.', 'Your application was declined. Write to us if you have questions.') : t('Arizangiz ko‘rib chiqilmoqda. Natija shu sahifada chiqadi.', 'Заявка на рассмотрении. Результат появится здесь.', 'Your application is being checked. The result will appear here.')}</Notice></div>
              : <form className="mt-4 grid gap-4" onSubmit={(e) => void apply(e)}><Field label={t('Kompaniya yoki ism', 'Компания или имя', 'Company or name')} name="company" required maxLength={120} /><label className="field">{t('Xizmat turi', 'Вид услуг', 'Service')}<select name="kind">{(['stay', 'transport', 'experience', 'guide'] as Kind[]).map((k) => <option key={k} value={k}>{tx(KIND[k])}</option>)}</select></label><Field label={t('Telefon', 'Телефон', 'Phone')} name="phone" type="tel" required minLength={5} maxLength={30} placeholder="+998" /><label className="field">{t('Qisqacha', 'Коротко о себе', 'In short')}<textarea name="about" rows={3} maxLength={1000} /></label>{error && <Notice bad>{error}</Notice>}<button className="btn btn-pine">{t('Ariza yuborish', 'Отправить заявку', 'Send application')}</button></form>}
          </div>
        </section>
      </div>
    </>
  );
}

/** Everyday words. The Uzbek column is what to say, so it stays Uzbek in every language. */
const PHRASES: [string, string, string][] = [['Assalomu alaykum', 'Здравствуйте', 'Hello'], ['Rahmat', 'Спасибо', 'Thank you'], ['Iltimos', 'Пожалуйста', 'Please'], ['Kechirasiz', 'Извините', 'Excuse me'], ['Bu qancha turadi?', 'Сколько это стоит?', 'How much is it?'], ['… qayerda?', 'Где …?', 'Where is …?'], ['Suv, iltimos', 'Воду, пожалуйста', 'Water, please'], ['Hisob, iltimos', 'Счёт, пожалуйста', 'The bill, please'], ['Go‘shtsiz bormi?', 'Есть без мяса?', 'Do you have it without meat?'], ['Yordam bering!', 'Помогите!', 'Help!']];
function Converter() {
  const { t } = useStore();
  const [usd, setUsd] = useState('100');
  const [uzs, setUzs] = useState(String(100 * UZS_PER_USD));
  const box = (label: string, value: string, change: (v: string) => void) => <Field label={label} type="number" inputMode="decimal" min={0} step="any" value={value} onChange={(e) => change(e.target.value)} />;
  return <><div className="grid max-w-md grid-cols-2 gap-3">{box('USD, $', usd, (v) => { setUsd(v); setUzs(v && String(Math.round(Number(v) * UZS_PER_USD))); })}{box(t('UZS, so‘m', 'UZS, сум', 'UZS, som'), uzs, (v) => { setUzs(v); setUsd(v && String(Math.round((Number(v) / UZS_PER_USD) * 100) / 100)); })}</div><p className="text-[0.95rem] text-mute">{t(`Taxminiy kurs: 1 $ = ${UZS_PER_USD} so‘m. Bank kursi biroz farq qiladi.`, `Примерный курс: 1 $ = ${UZS_PER_USD} сум. Курс банка немного отличается.`, `Approximate rate: $1 = ${UZS_PER_USD} som. Bank rates differ slightly.`)}</p></>;
}

export function Tips() {
  const { t } = useStore();
  const ext = (url: string) => <p><a className="link" href={`https://${url}`} target="_blank" rel="noopener">{url}</a></p>;
  return (
    <>
      <Head title={t('Foydali maslahatlar', 'Полезные советы', 'Travel tips')} lead={t('Chet eldan kelayotgan mehmonlar uchun qisqa qoidalar. 2026-yil dekabrida tekshirilgan.', 'Короткие правила для гостей из-за рубежа. Проверено в декабре 2026 года.', 'Short rules for visitors from abroad. Checked in December 2026.')} />
      <Prose rows={[
        [t('Valyuta hisoblagich', 'Калькулятор валют', 'Currency converter'), <Converter />],
        [t('So‘zlashgich', 'Разговорник', 'Phrasebook'), <dl className="grid gap-x-8 sm:grid-cols-2">{PHRASES.map(([uz, ru, en]) => <div key={uz} className="border-b border-line py-2"><dt lang="uz" className="font-medium">{uz}</dt><dd className="text-mute">{t(`${ru} / ${en}`, ru, en)}</dd></div>)}</dl>],
        [t('Viza', 'Виза', 'Visa'), <><p>{t('Yevropa Ittifoqining aksariyat davlatlari, Buyuk Britaniya, Yaponiya, Janubiy Koreya, Turkiya, Xitoy va boshqa ko‘plab davlatlar fuqarolari 30 kungacha vizasiz keladi. 2026-yil 1-yanvardan AQSH fuqarolari ham.', 'Граждане большинства стран ЕС, Великобритании, Японии, Южной Кореи, Турции, Китая и многих других стран въезжают без визы на срок до 30 дней. С 1 января 2026 года и граждане США.', 'Citizens of most EU countries, the UK, Japan, South Korea, Turkey, China and many others can stay up to 30 days without a visa. Since 1 January 2026 this includes US citizens.')}</p><p>{t('Boshqalar uchun elektron viza bor: 20 dollardan, kelishdan kamida 3 ish kuni oldin topshiriladi. O‘z davlatingiz uchun qoidani rasmiy saytda tekshiring.', 'Для остальных есть электронная виза: от 20 долларов, подавать минимум за 3 рабочих дня. Проверьте правило для своей страны на официальном сайте.', 'Others can get an e-visa from $20, applied for at least 3 working days ahead. Check the rule for your country on the official site.')}</p><p><A to="/visa/" className="link">{t('O‘z davlatingiz uchun tekshirish', 'Проверить для своей страны', 'Check for your country')}</A></p>{ext('e-visa.gov.uz')}</>],
        [t('Ro‘yxatdan o‘tish', 'Регистрация', 'Registration'), <><p>{t('Ko‘pchilik chet elliklar kelgandan keyin 3 ish kuni ichida ro‘yxatdan o‘tishi kerak. Mehmonxona buni o‘zi qiladi.', 'Большинству иностранцев нужно зарегистрироваться в течение 3 рабочих дней. Отель делает это сам.', 'Most foreign visitors must be registered within 3 working days. Hotels do it for you.')}</p><p>{t('Tanishnikida yashasangiz, uy egasi sizni E-mehmon tizimida ro‘yxatga oladi.', 'Если вы живёте у знакомых, хозяин регистрирует вас в системе E-mehmon.', 'If you stay in a private home, your host registers you in the E-mehmon system.')}</p></>],
        [t('Poyezd chiptasi', 'Билеты на поезд', 'Train tickets'), <><p>{t('Aprel–may va sentyabr–oktyabrda ertalabki tezyurar poyezdlar bir necha kunda tugaydi. Sotuv jo‘nashdan 45–60 kun oldin ochiladi. Chiptadagi ism pasportdagi bilan bir xil bo‘lsin.', 'В апреле–мае и сентябре–октябре утренние скоростные поезда раскупают за несколько дней. Продажа открывается за 45–60 дней. Имя в билете должно совпадать с паспортом.', 'In April–May and September–October the morning fast trains sell out within days. Sales open 45–60 days ahead. The name on the ticket has to match the passport.')}</p>{ext('eticket.uzrailpass.uz')}</>],
        [t('Pul', 'Деньги', 'Money'), <p>{t('Visa va Mastercard shaharlardagi bankomat, mehmonxona va ko‘p restoranlarda ishlaydi. Bozor va choyxona uchun naqd so‘m oling. Valyutani faqat bank yoki mehmonxonada almashtiring.', 'Visa и Mastercard работают в банкоматах, отелях и многих ресторанах, но карты российских банков не принимают. Для базаров держите наличные сумы. Меняйте валюту только в банке или отеле.', 'Visa and Mastercard work at city ATMs, hotels and many restaurants. Keep cash som for bazaars. Change money only at a bank or a hotel desk.')}</p>],
        [t('Aloqa va taksi', 'Связь и такси', 'SIM cards and taxis'), <p>{t('SIM-karta pasport bilan sotiladi. Shaharlarda Yandex Go ilovasi qulay: narxni oldindan ko‘rasiz.', 'SIM-карту продают по паспорту. В городах удобно ездить через Yandex Go: цена видна заранее.', 'You need your passport to buy a SIM card. Yandex Go is handy in cities because you see the fare first.')}</p>],
        [t('Kiyim va odob', 'Одежда и этикет', 'Clothing and manners'), <p>{t('Masjid va ziyoratgohlarda yelka va tizza yopiq bo‘lsin, ayollarga ro‘mol kerak bo‘lishi mumkin. Gilamga chiqishdan oldin poyabzalni yeching.', 'В мечетях и святых местах закройте плечи и колени, женщинам может понадобиться платок. Перед ковром снимайте обувь.', 'Cover shoulders and knees at mosques and shrines; women may need a headscarf. Take your shoes off before stepping on the carpets.')}</p>],
        [t('Yordam raqamlari', 'Телефоны помощи', 'Help lines'), <Phones />],
      ]} />
    </>
  );
}

export function Privacy() {
  const { t } = useStore();
  return (
    <>
      <Head title={t('Maxfiylik', 'Конфиденциальность', 'Privacy')} />
      <Prose rows={[
        ...(isDemo ? [[t('Demo rejim', 'Демо-режим', 'Demo mode'), <p>{t('Sayt hozir demo rejimda. Yozgan barcha ma’lumotingiz faqat shu brauzerda turadi va brauzer xotirasini tozalasangiz o‘chadi. Haqiqiy parolingizni kiritmang.', 'Сайт работает в демо-режиме. Всё, что вы вводите, хранится только в этом браузере и исчезнет при очистке данных. Не вводите настоящий пароль.', 'The site is in demo mode. Everything you type stays in this browser and disappears when you clear its data. Do not enter a real password.')}</p>] as [string, ReactNode]] : []),
        [t('Nimani saqlaymiz', 'Что мы храним', 'What we keep'), <p>{t('Ism, email, telefon, bron so‘rovlari, saqlangan rejalar va sevimlilar. Bular so‘rovingizni bajarish uchun kerak.', 'Имя, email, телефон, заявки, сохранённые планы и избранное. Это нужно, чтобы выполнить вашу заявку.', 'Your name, email, phone, booking requests, saved plans and favourites. We need them to handle your request.')}</p>],
        [t('Kim ko‘radi', 'Кто это видит', 'Who sees it'), <p>{t('Administrator va siz so‘rov yuborgan hamkor. Boshqa hamkorlar va mehmonlar ko‘rmaydi.', 'Администратор и партнёр, которому отправлена заявка. Другие партнёры и гости не видят.', 'The administrator and the partner you sent the request to. Other partners and guests do not.')}</p>],
        [t('Kuzatuv', 'Отслеживание', 'Tracking'), <p>{t('Reklama yoki tahlil kukilari yo‘q. Brauzeringizda faqat kirish holati, valyuta, safar savati, «Safar oldidan» ro‘yxati, oxirgi ko‘rgan takliflaringiz va hisobsiz yuborgan so‘rovlaringiz raqami bilan telefoni saqlanadi. Ularni «So‘rovim holati» sahifasidan olib tashlash mumkin.', 'Рекламных и аналитических cookie нет. В браузере хранятся только вход, валюта, корзина поездки, список «Перед поездкой», последние просмотренные предложения, а также номер и телефон заявок без аккаунта. Их можно убрать на странице «Статус заявки».', 'There are no advertising or analytics cookies. Your browser keeps only your sign-in, currency, trip, “Before you go” list, recently viewed offers, and the number and phone of requests sent without an account. You can remove those on the “My request” page.')}</p>],
        [t('O‘chirish', 'Удаление', 'Deletion'), <p><A to="/contact/" className="link">{t('Aloqa sahifasi', 'Страница контактов', 'The contact page')}</A>{t('dan yozing, ma’lumotlaringizni o‘chiramiz.', ': напишите нам, и мы удалим ваши данные.', ': write to us and we will delete your data.')}</p>],
      ]} />
    </>
  );
}

export function Credits() {
  const { t, tx } = useStore();
  return (
    <>
      <Head title={t('Suratlar mualliflari', 'Авторы фотографий', 'Photo credits')} lead={t('Fotosuratlar ochiq litsenziya bilan olingan, o‘lchami va kadri o‘zgartirilgan.', 'Фотографии взяты по открытым лицензиям, размер и кадр изменены.', 'Photos are used under open licences and have been resized and cropped.')}><p className="mt-2 text-white/85">{t('Ikonlar', 'Иконки', 'Icons')}: <a className="link hover:text-pine!" href="https://phosphoricons.com" target="_blank" rel="noopener">Phosphor Icons</a>, MIT</p></Head>
      <ul className="wrap grid gap-x-8 gap-y-4 py-5 md:py-10 sm:grid-cols-2 lg:grid-cols-3">{(Object.values(PHOTOS) as Photo[]).map((p) => <li key={p.file} className="grid grid-cols-[4rem_1fr] gap-3 md:grid-cols-[6rem_1fr] md:gap-4"><img src={photoUrl(p, 'sm')} alt="" loading="lazy" className="aspect-square w-full rounded-xl object-cover" /><p className="text-[0.95rem]">{tx(p.alt)}<br /><a className="link" href={p.source} target="_blank" rel="noopener">{p.author}</a>, {p.licence}</p></li>)}</ul>
    </>
  );
}

export function NotFound() {
  const { t } = useStore();
  return <div className="wrap grid justify-items-start gap-5 py-20 md:py-28"><Icon name="compass" look="duo" className="size-14! text-gold" /><h1>{t('Bu yo‘l hech qayerga olib bormaydi', 'Эта дорога никуда не ведёт', 'This road leads nowhere')}</h1><p className="text-lg">{t('Sahifa topilmadi. Bosh sahifadan davom eting.', 'Страница не найдена. Продолжите с главной.', 'Page not found. Carry on from the home page.')}</p><A to="/" className="btn btn-pine">{t('Bosh sahifa', 'На главную', 'Home')}</A></div>;
}
