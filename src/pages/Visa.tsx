import { A, Head, Icon } from '../components/ui.tsx';
import { countries, visaRule, type Rule } from '../content/visa.ts';
import { useQuery, useStore } from '../lib/store.tsx';

export function Visa() {
  const { t, lang } = useStore();
  const [q, set] = useQuery();
  const code = q.get('c') ?? '', rule = visaRule(code);
  const list = countries(lang), name = list.find(([c]) => c === code)?.[1];
  const free = (n: number) => [t(`Viza kerak emas, ${n} kungacha`, `Виза не нужна, до ${n} дней`, `No visa needed for up to ${n} days`), t('Chegarada pasportning o‘zi kifoya. Uzoqroq qolmoqchi bo‘lsangiz, viza oling.', 'На границе достаточно паспорта. Если хотите остаться дольше, оформите визу.', 'Your passport is enough at the border. To stay longer, get a visa.')];
  const answer: Record<Rule, string[]> = {
    free: [t('Viza kerak emas', 'Виза не нужна', 'No visa needed'), t('Kun cheklovi yo‘q, lekin ro‘yxatdan o‘tish qoidasi amal qiladi.', 'Срок не ограничен, но правила регистрации действуют.', 'There is no day limit, but the registration rules still apply.')],
    d60: free(60), d30: free(30),
    evisa: [t('Elektron viza kerak', 'Нужна электронная виза', 'You need an e-visa'), t('Internetdan olinadi: bir martalik 20, ikki martalik 35, ko‘p martalik 50 dollar. Kelishdan kamida 3 ish kuni oldin topshiring va chop etib oling.', 'Оформляется онлайн: однократная 20, двукратная 35, многократная 50 долларов. Подайте минимум за 3 рабочих дня и распечатайте.', 'Apply online: $20 for one entry, $35 for two, $50 for several. Apply at least 3 working days ahead and print it.')],
    embassy: [t('Elchixona orqali viza kerak', 'Нужна виза через посольство', 'You need a visa from an embassy'), t('Avval taklifnoma rasmiylashtiriladi, bu bir necha haftagacha cho‘zilishi mumkin. Erta boshlang.', 'Сначала оформляют приглашение, это может занять до нескольких недель. Начните заранее.', 'An invitation letter comes first and the whole thing can take weeks, so start early.')],
    ask: [t('Rasmiy saytda tekshiring', 'Проверьте на официальном сайте', 'Check the official site'), t('Bu davlat bo‘yicha manbalar bir-biriga zid: vizasiz 30 kun yoki elektron viza.', 'Источники по этой стране расходятся: 30 дней без визы или электронная виза.', 'Sources disagree on this country: 30 days visa-free, or an e-visa.')],
    some: code === 'IN'
      ? [t('Ko‘pchilikka elektron viza kerak', 'Большинству нужна электронная виза', 'Most people need an e-visa'), t('AQSH, Buyuk Britaniya, Shengen, Yaponiya, Koreya, Kanada, Avstraliya yoki Yangi Zelandiyaning amaldagi ko‘p martalik vizasi va qaytish chiptasi bo‘lsa, 30 kungacha vizasiz.', 'С действующей многократной визой США, Великобритании, Шенгена, Японии, Кореи, Канады, Австралии или Новой Зеландии и обратным билетом можно без визы до 30 дней.', 'With a valid multiple-entry visa from the US, UK, Schengen area, Japan, Korea, Canada, Australia or New Zealand and an onward ticket, you can stay 30 days visa-free.')]
      : [t('Yoshga bog‘liq', 'Зависит от возраста', 'It depends on your age'), t('55 yoshdan 30 kungacha vizasiz, boshqalarga elektron viza kerak.', 'С 55 лет до 30 дней без визы, остальным нужна электронная.', 'From age 55 you can stay 30 days visa-free. Everyone else needs an e-visa.')],
  };
  const ok = rule === 'free' || rule === 'd60' || rule === 'd30';
  const official = <a className="btn btn-line" href="https://e-visa.gov.uz" target="_blank" rel="noopener">{t('Rasmiy sayt: e-visa.gov.uz', 'Официальный сайт: e-visa.gov.uz', 'Official site: e-visa.gov.uz')}</a>;
  return (
    <>
      <Head title={t('Viza kerakmi?', 'Нужна ли виза?', 'Do you need a visa?')} lead={t('Pasportingiz qaysi davlatniki ekanini tanlang.', 'Выберите, какой страны у вас паспорт.', 'Choose the country of your passport.')} />
      <div className="wrap grid gap-8 pt-6 pb-14 md:gap-14 md:pt-8 md:pb-24 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <label className="field max-w-md">{t('Pasport davlati', 'Страна паспорта', 'Passport country')}<select value={name ? code : ''} onChange={(e) => set({ c: e.target.value })}><option value="">{t('Davlatni tanlang', 'Выберите страну', 'Choose a country')}</option>{list.map(([c, n]) => <option key={c} value={c}>{n}</option>)}</select></label>
          <div aria-live="polite">{rule && <section className="mt-6 rounded-2xl bg-sand-soft p-5 md:mt-8 md:p-8">
            <p className="flex items-center gap-2 text-mute"><Icon name={ok ? 'check' : 'info'} className={ok ? 'text-pine' : 'text-gold-ink'} />{name}</p>
            <h2 className="mt-2">{answer[rule][0]}</h2>
            <p className="mt-2 max-w-[56ch]">{answer[rule][1]}</p>
            <div className="mt-5 flex flex-wrap gap-2.5">{ok && <A to="/planner/" className="btn btn-pine">{t('Safarni rejalash', 'Спланировать поездку', 'Plan the trip')}</A>}{official}</div>
          </section>}</div>
          <p className="mt-4 max-w-[60ch] text-[0.92rem] text-mute">{t('2026-yil 24-dekabrda tekshirilgan, sentyabrda yangilangan ro‘yxatlar asosida. Qoida o‘zgarishi mumkin: chipta olishdan oldin rasmiy saytda tasdiqlang.', 'Проверено 24 декабря 2026 года по спискам, обновлённым в сентябре. Правила меняются: перед покупкой билета сверьтесь с официальным сайтом.', 'Checked on 24 December 2026 against lists updated in September. Rules change, so confirm on the official site before you buy a ticket.')}</p>
        </div>
        <section><h2>{t('Hammaga tegishli', 'Касается всех', 'For everyone')}</h2>
          <ul className="mt-3">{[
            [t('Ro‘yxatdan o‘tish', 'Регистрация', 'Registration'), t('Kelgandan keyin 3 ish kuni ichida. Mehmonxona o‘zi qiladi, uyda yashasangiz uy egasi.', 'В течение 3 рабочих дней после приезда. Отель делает это сам, в частном доме это делает хозяин.', 'Within 3 working days of arrival. Hotels do it for you; in a private home, your host does.')],
            [t('Pasport', 'Паспорт', 'Passport'), t('Asli va nusxasi yoningizda bo‘lsin: mehmonxona va poyezdda so‘rashadi.', 'Держите с собой оригинал и копию: их спросят в отеле и поезде.', 'Keep the original and a copy with you: hotels and trains ask for it.')],
            [t('BAA rezidentlari', 'Резиденты ОАЭ', 'UAE residents'), t('Rezidentlik vizasi kirgandan keyin yana 90 kun amal qilsa, istalgan pasport bilan 30 kun vizasiz.', 'С любым паспортом 30 дней без визы, если резидентская виза действует ещё 90 дней после въезда.', 'Any passport gets 30 days visa-free if the residence visa is valid for 90 days after entry.')],
          ].map(([h, text]) => <li key={h} className="border-b border-line py-4 last:border-0"><h3>{h}</h3><p className="mt-1 text-mute">{text}</p></li>)}</ul>
          <A to="/tips/" className="link">{t('Pul, aloqa va boshqa maslahatlar', 'Деньги, связь и другие советы', 'Money, SIM cards and other tips')}</A>
        </section>
      </div>
    </>
  );
}
