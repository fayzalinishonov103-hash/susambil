# SUSAMBIL

O‘zbekiston bo‘ylab sayohatni rejalash va bron so‘rovi yuborish platformasi. Uch tilda: o‘zbek, rus, ingliz.
React, TypeScript, Tailwind CSS va Supabase.

## Ishga tushirish

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # reja, narx va baza ruxsatlari testlari
npm run build      # tayyor sahifalar dist/ ichida
```

Supabase kalitlari bo‘lmasa sayt **demo rejimda** ishlaydi: hamma yozuv tashrif buyuruvchining o‘z brauzerida turadi, hech kimga yuborilmaydi. Demo hisoblar kirish sahifasida ko‘rsatilgan va faqat shu rejimda bor.

## Supabase ulash

1. Supabase’da loyiha oching, SQL Editor’da `supabase/schema.sql` ni ishga tushiring. Namuna takliflar kerak bo‘lsa, keyin `supabase/seed.sql` ni ham.
2. Render’dagi `susambil-travel` xizmatiga `VITE_SUPABASE_URL` va `VITE_SUPABASE_ANON_KEY` ni kiriting (Supabase: Settings, API) va qayta yig‘ing. `service_role` kalitini bu yerga hech qachon qo‘ymang.
3. Supabase’da Authentication, URL Configuration bo‘limida Site URL ga sayt manzilini, Redirect URLs ga `https://SAYT-MANZILI/login/**` ni yozing. Parolni tiklash xati shu manzilga qaytaradi.
4. Saytda oddiy hisob oching, keyin o‘zingizga admin huquqini bering:

```sql
update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'SIZNING-EMAIL');
```

5. Telegram xabarlari: admin panel, Integratsiyalar bo‘limida bot tokeni va chat raqamini kiriting. Token faqat bazada turadi, saytga chiqmaydi. Har bir yangi so‘rov, xabar, hamkor arizasi va tekshiriladigan taklif o‘sha chatga keladi. So‘rovda mijozning ismi va telefoni bo‘ladi, shuning uchun chatga faqat o‘z odamlaringizni qo‘shing.

6. Telefon, Telegram va manzil: admin panel, Sozlamalar. Kiritilgani aloqa sahifasida va sayt pastida chiqadi.

So‘rov yuborish uchun hisob shart emas: mehmon so‘rov raqami va telefoni bilan `/request/` sahifasida javobni ko‘radi. So‘rov tasdiqlangach yoki rad etilgach, kabinetda mijozga Telegram, WhatsApp yoki SMS orqali yuboriladigan tayyor matn chiqadi. Hisobsiz so‘rovlar soatiga butun sayt bo‘yicha 400 ta xizmat bilan cheklangan, chegara `request_bookings` ichida.

Hamkorlar suratlari Supabase Storage’dagi `listings` papkasida saqlanadi, uni `schema.sql` o‘zi ochadi.

## Tuzilishi

| Joy | Nima |
| --- | --- |
| `src/pages` | Sahifalar, `dash/` ichida sayohatchi, hamkor va admin kabinetlari |
| `src/lib/plan.ts`, `suggest.ts`, `price.ts` | Marshrut, tavsiya va narx hisobi |
| `src/lib/data` | Ma’lumot qatlami: `supabase.ts` va `demo.ts` bitta `Api` shartnomasini bajaradi |
| `src/lib/integrations.ts` | Temir yo‘l, avia, avtobus va to‘lov xizmatlari ulanadigan joy. Hozir hech biri ulanmagan |
| `src/content/seasons.ts` | Oylar bo‘yicha harorat va festivallar. Festival oylari 2026-yil taqvimidan, har yili yangilang |
| `src/content` | Shaharlar, yashirin joylar, marshrutlar, suratlar va namuna takliflar |
| `supabase/schema.sql` | Jadvallar, ruxsatlar (RLS) va bron qoidalari |
| `main.py` | Eski server manzilidan saytga yo‘naltiradi |

## Bilib qo‘ying

- `demo: true` takliflar namuna, saytda «Namuna» belgisi bilan chiqadi. Haqiqiy hamkorlar qo‘shilgach o‘chiring: `delete from listings where demo;`
- Poyezd narxlari 2026-yil oktyabrdagi ochiq manbalardan, `src/lib/plan.ts` va `src/content/listings.ts` ichida.
- Suratlar ochiq litsenziyada, mualliflari `/credits/` sahifasida ko‘rsatilishi shart.
