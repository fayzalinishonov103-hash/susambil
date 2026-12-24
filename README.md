# Susambil

O‘zbekiston bo‘ylab sayohat rejasini tuzish va so‘rov yuborish sayti. Uch tilda: o‘zbek, rus, ingliz.

- **Sayt** (`src/`): Astro bilan yig‘iladigan statik sahifalar. Render’da `susambil-travel`.
- **Server** (`main.py`, `backend/`): FastAPI. So‘rovlarni bazaga yozadi, Telegram’ga xabar yuboradi, admin panelga ma’lumot beradi. Render’da `susambil`.
- **Admin panel**: `/admin/`.

## Ishga tushirish

```bash
npm install
PUBLIC_API_URL=http://localhost:8000 npm run dev      # http://localhost:4321

pip install -r requirements.txt
ADMIN_PASSWORD=sinov uvicorn main:app --port 8000
```

## Tekshirish

```bash
npm test && npm run build
pip install pytest && PYTHONPATH=. pytest tests
```

## Render sozlamalari (`susambil` servisi, Environment)

| Kalit | Nima uchun |
| --- | --- |
| `ADMIN_USER` | Admin panel logini. Kiritilmasa: `admin`. |
| `ADMIN_PASSWORD` | Admin panel paroli, kamida 12 belgi. Bo‘lmasa, panelga kirib bo‘lmaydi. |
| `DATABASE_URL` | PostgreSQL manzili. Bo‘lmasa, so‘rovlar vaqtinchalik faylga yoziladi va server uxlaganda yo‘qoladi. |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Yangi so‘rov haqida xabar. |

## Nimani qayerda o‘zgartirish

- Shaharlar: `src/content/cities.ts`
- Tayyor yo‘nalishlar: `src/content/tours.ts`
- Narxlar va yo‘l vaqtlari: `src/lib/plan.ts` (2026-yil oktyabr–noyabrda tekshirilgan)
- Telefon, Telegram va boshqa kontaktlar: admin panelda
