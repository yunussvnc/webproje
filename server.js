import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import xss from 'xss';
import nodemailer from 'nodemailer';
import serverless from 'serverless-http';
import Joi from 'joi';

// Load environment variables
dotenv.config();

const app = express();

// Middlewares
app.use(helmet());

// CORS ayarı (daha fazla günlükleme ve 'null' origin desteği ekledik)
const allowedOrigins = process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : null;
console.log('CORS allowedOrigins:', allowedOrigins || 'ALL');
app.use(cors({
    origin: (origin, cb) => {
        // origin === undefined or null (server-to-server or some file:// cases) we allow when allowedOrigins is not set
        console.log('CORS origin check, incoming origin:', origin);
        if (!allowedOrigins) return cb(null, true); // Herkese izin
        // Allow explicit null origin (e.g., file:// in some browsers) if present in allowedOrigins or when allowedOrigins contains '*'
        if (!origin || origin === 'null') return cb(null, true);
        return allowedOrigins.includes(origin) ? cb(null, true) : cb(new Error('Not allowed by CORS'));
    },
    optionsSuccessStatus: 204,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));

// Development helper: explicitly set permissive CORS headers when allowedOrigins is not set
if (!allowedOrigins) {
    app.use((req, res, next) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        next();
    });
}
// Enable preflight for all routes
app.options('*', cors());

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiter
const contactLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false
});

// Joi validation schema
const contactSchema = Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().max(200).required(),
    message: Joi.string().min(5).max(5000).required(),
    subject: Joi.string().max(150).allow('', null),
    phone: Joi.string().max(30).allow('', null),
});

// Contact endpoint
app.post('/api/contact', contactLimiter, async (req, res) => {
    try {
        const { error, value } = contactSchema.validate(req.body || {}, { stripUnknown: true });
        if (error) return res.status(400).json({ success: false, error: error.details[0].message });

        // Input sanitization
        const clean = v => xss(String(v || '').trim());
        const name = clean(value.name);
        const email = clean(value.email);
        const message = clean(value.message);
        const subject = clean(value.subject || `Yeni mesaj - ${name}`);
        const phone = clean(value.phone || '-');

        // SMTP config
        const smtpUser = process.env.EMAIL_USER;
        const smtpPass = process.env.EMAIL_PASS;
        const smtpHost = process.env.EMAIL_HOST || 'smtp.gmail.com';
        const smtpPort = Number(process.env.EMAIL_PORT || 465);
        const smtpSecure = process.env.EMAIL_SECURE ? process.env.EMAIL_SECURE === 'true' : smtpPort === 465;

        if (!smtpUser || !smtpPass) {
            console.error('SMTP credentials missing in .env');
            return res.status(500).json({ success: false, error: 'Mail servisi yapılandırılmamış.' });
        }

        const transporter = nodemailer.createTransport({
            host: smtpHost,
            port: smtpPort,
            secure: smtpSecure,
            auth: { user: smtpUser, pass: smtpPass },
        });

        const to = process.env.EMAIL_TO || smtpUser;

        const mailOptions = {
            from: `${name} <${email}>`,
            to,
            subject: `[İletişim Formu] ${subject}`,
            replyTo: email,
            text: `İsim: ${name}\nE-posta: ${email}\nTelefon: ${phone}\n\nMesaj:\n${message}`,
            html: `<h3>İletişim Formu</h3>
                   <p><strong>İsim:</strong> ${name}</p>
                   <p><strong>E-posta:</strong> ${email}</p>
                   <p><strong>Telefon:</strong> ${phone}</p>
                   <hr/>
                   <p>${message.replace(/\n/g, '<br/>')}</p>`
        };

        await transporter.sendMail(mailOptions);
        return res.json({ success: true });
    } catch (err) {
        console.error('Mail gönderme hatası:', err);
        return res.status(500).json({ success: false, error: 'E-posta gönderilemedi.' });
    }
});

// Health endpoint
app.get('/api/health', (req, res) => res.json({ ok: true }));

// Local server
const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'production' && process.argv[1] && process.argv[1].endsWith('server.js')) {
    app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
}

// Serverless export
export const handler = serverless(app);
export default handler;
