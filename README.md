# UG Ajans - Mail API

Bu küçük Node.js/Express uygulaması web sitenizin iletişim formundan gelen gönderimleri e-posta olarak iletmek için kullanılır.

Özellikler:

- Express.js
- Nodemailer ile SMTP e-posta gönderimi
- .env üzerinden yapılandırma (dotenv)
- CORS, helmet, rate-limit ve XSS temizleme
- Vercel / Netlify Functions ile uyumlu (serverless-http kullanır)

## Kurulum

1. Bağımlılıkları yükleyin:

```powershell
cd d:/webproje
npm install
```

2. `.env` dosyası oluşturun (örnek):

```
EMAIL_USER=youremail@gmail.com
EMAIL_PASS=yourpassword
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=465
EMAIL_SECURE=true
EMAIL_TO=owner@example.com
CORS_ORIGINS=http://localhost:5500
```

Not: Gmail kullanıyorsanız uygulama şifreleri veya uygun güvenlik ayarlarını yapmanız gerekebilir.

## Lokalde çalıştırma

```powershell
npm run dev
# veya
node server.js
```

Sunucu varsayılan olarak `3000` portunda çalışır. Sağlık kontrolü: `GET /api/health`.

## Frontend örneği (fetch)

```js
async function sendContact(data) {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

// çağrı örneği
sendContact({ name: 'Ali', email: 'ali@example.com', message: 'Merhaba!' })
  .then(console.log)
  .catch(console.error);
```

## Vercel / Netlify notları

- Vercel: Bu repo`da `server.js`kök dizinde olduğundan bir API route olarak kullanmak için`api/server.js`altına taşıyabilir veya`vercel.json`ile yapılandırabilirsiniz. Vercel serverless handler`export default` edilen fonksiyonu kullanır.
- Netlify Functions: `netlify/functions` dizinine `server.js` koyup `NETLIFY_USE` gibi ayarlarla kullanabilirsiniz.

## Hata ayıklama

- Eğer e-posta gönderilemiyorsa `.env` içindeki SMTP bilgilerini kontrol edin. Loglar konsola yazılır.

---

Hazır. İsterseniz `server.js`'i `api/contact.js` altına taşıyıp Vercel için örnek `vercel.json` yapılandırması da ekleyebilirim.
