import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import Joi from 'joi';
import xss from 'xss';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Security headers
app.use(helmet());

// CORS – allow only configured origins
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5500,http://127.0.0.1:5500').split(',');
app.use(cors({
    origin: function (origin, cb) {
        if (!origin) return cb(null, true);
        return allowedOrigins.includes(origin) ? cb(null, true) : cb(new Error('Not allowed by CORS'));
    }
}));
app.use(express.json());

// Rate limit: max 20 requests / 10 minutes per IP
const limiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 20 });
app.use('/api/contact', limiter);

app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, phone, subject, message } = req.body || {};

        // Validate payload
        const schema = Joi.object({
            name: Joi.string().min(2).max(100).required(),
            email: Joi.string().email().max(200).required(),
            phone: Joi.string().max(30).allow('', null),
            subject: Joi.string().max(150).allow('', null),
            message: Joi.string().min(5).max(5000).required()
        });
        const { error, value } = schema.validate({ name, email, phone, subject, message });
        if (error) return res.status(400).json({ ok: false, error: 'Geçersiz alan: ' + error.details[0].path.join('.') });

        // Sanitize to prevent header/script injection
        const clean = (v) => xss(String(v || '').trim());
        const cleanName = clean(value.name);
        const cleanEmail = clean(value.email);
        const cleanPhone = clean(value.phone);
        const cleanSubject = clean(value.subject);
        const cleanMessage = clean(value.message);

        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT || 587),
            secure: Boolean(process.env.SMTP_SECURE === 'true'),
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });

        const to = process.env.MAIL_TO || process.env.SMTP_USER;

        const info = await transporter.sendMail({
            from: `UG Ajans Website <${process.env.MAIL_FROM || process.env.SMTP_USER}>`,
            to,
            subject: `[İletişim Formu] ${cleanSubject || 'Yeni Mesaj'}`,
            replyTo: cleanEmail,
            text: `Ad Soyad: ${cleanName}\nE-posta: ${cleanEmail}\nTelefon: ${cleanPhone || '-'}\nKonu: ${cleanSubject || '-'}\n\nMesaj:\n${cleanMessage}`,
            html: `
        <h2>İletişim Formu</h2>
        <p><b>Ad Soyad:</b> ${cleanName}</p>
        <p><b>E-posta:</b> ${cleanEmail}</p>
        <p><b>Telefon:</b> ${cleanPhone || '-'}</p>
        <p><b>Konu:</b> ${cleanSubject || '-'}</p>
        <p><b>Mesaj:</b><br/>${(cleanMessage || '').replace(/\n/g, '<br/>')}</p>
      `
        });

        return res.json({ ok: true, id: info.messageId });
    } catch (err) {
        console.error('Mail gönderilemedi:', err);
        return res.status(500).json({ ok: false, error: 'Sunucu hatası' });
    }
});

app.listen(port, () => {
    console.log(`Mail API çalışıyor: http://localhost:${port}`);
});


