const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const xss = require('xss');
const nodemailer = require('nodemailer');
const serverless = require('serverless-http');
const Joi = require('joi');
const path = require('path');

// Admin imports
const AdminController = require('./admin/controllers/AdminController');
const ContactController = require('./admin/controllers/ContactController');
const ServiceController = require('./admin/controllers/ServiceController');
const Contact = require('./admin/models/Contact');

// Load environment variables
dotenv.config();

// Get current directory (__dirname is available in CommonJS)

const app = express();

// Middlewares
app.use(helmet());

// Static files
app.use(express.static(path.join(__dirname)));
app.use('/admin', express.static(path.join(__dirname, 'admin')));

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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
        const smtpUser = process.env.SMTP_USER || process.env.EMAIL_USER;
        const smtpPass = process.env.SMTP_PASS || process.env.EMAIL_PASS;
        const smtpHost = process.env.SMTP_HOST || process.env.EMAIL_HOST || 'smtp.gmail.com';
        const smtpPort = Number(process.env.SMTP_PORT || process.env.EMAIL_PORT || 465);
        const smtpSecure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : (process.env.EMAIL_SECURE ? process.env.EMAIL_SECURE === 'true' : smtpPort === 465);

        if (!smtpUser || !smtpPass) {
            console.error('SMTP credentials missing in .env');
            return res.status(500).json({ success: false, error: 'Mail servisi yapılandırılmamış.' });
        }

        const transporter = nodemailer.createTransport({
            host: smtpHost,
            port: smtpPort,
            secure: smtpSecure,
            auth: { user: smtpUser, pass: smtpPass },
            tls: {
                rejectUnauthorized: false
            }
        });

        const to = process.env.MAIL_TO || process.env.EMAIL_TO || smtpUser;

        const mailOptions = {
            from: `"CEM AJANS Web Sitesi" <${smtpUser}>`,
            to,
            subject: `CEM AJANS - Yeni İletişim Talebi: ${subject}`,
            replyTo: email,
            text: `CEM AJANS Web Sitesi - Yeni İletişim Talebi\n\nİsim: ${name}\nE-posta: ${email}\nTelefon: ${phone}\nKonu: ${subject}\n\nMesaj:\n${message}\n\n---\nBu mesaj CEM AJANS web sitesindeki iletişim formundan gönderilmiştir.`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: #2c3e50; color: white; padding: 20px; text-align: center;">
                        <h2 style="margin: 0;">CEM AJANS</h2>
                        <p style="margin: 5px 0 0 0;">Yeni İletişim Talebi</p>
                    </div>
                    <div style="padding: 20px; background: #f8f9fa;">
                        <h3 style="color: #2c3e50; margin-top: 0;">İletişim Bilgileri</h3>
                        <p><strong>İsim:</strong> ${name}</p>
                        <p><strong>E-posta:</strong> <a href="mailto:${email}">${email}</a></p>
                        <p><strong>Telefon:</strong> ${phone}</p>
                        <p><strong>Konu:</strong> ${subject}</p>
                        <hr style="border: 1px solid #ddd; margin: 20px 0;">
                        <h4 style="color: #2c3e50;">Mesaj:</h4>
                        <div style="background: white; padding: 15px; border-left: 4px solid #3498db;">
                            ${message.replace(/\n/g, '<br/>')}
                        </div>
                    </div>
                    <div style="background: #ecf0f1; padding: 15px; text-align: center; font-size: 12px; color: #7f8c8d;">
                        <p>Bu mesaj CEM AJANS web sitesindeki iletişim formundan gönderilmiştir.</p>
                        <p>Yanıtlamak için yukarıdaki e-posta adresini kullanabilirsiniz.</p>
                    </div>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);

        // Save to database
        Contact.save({
            name,
            email,
            phone,
            message
        });

        return res.json({ success: true });
    } catch (err) {
        console.error('Mail gönderme hatası:', err);
        return res.status(500).json({ success: false, error: 'E-posta gönderilemedi.' });
    }
});

// Health endpoint
app.get('/api/health', (req, res) => res.json({ ok: true }));

// Admin Routes
app.get('/admin', AdminController.dashboard);
app.get('/admin/contacts', AdminController.contacts);
app.get('/admin/contacts/:id', AdminController.contactDetail);
app.get('/admin/services', AdminController.services);
app.get('/admin/services/new', AdminController.serviceForm);
app.get('/admin/services/:id/edit', AdminController.serviceForm);

// Admin API Routes
app.post('/admin/api/contacts', ContactController.create);
app.get('/admin/api/contacts', ContactController.getAll);
app.get('/admin/api/contacts/:id', ContactController.getById);
app.post('/admin/api/contacts/:id/status', ContactController.updateStatus);
app.post('/admin/api/contacts/mark-read', ContactController.markAsRead);
app.delete('/admin/api/contacts/:id', ContactController.delete);
app.get('/admin/api/contacts/stats', ContactController.getStats);

app.get('/admin/api/services', ServiceController.getAll);
app.get('/admin/api/services/:id', ServiceController.getById);
app.post('/admin/api/services', ServiceController.create);
app.put('/admin/api/services/:id', ServiceController.update);
app.post('/admin/api/services/:id/toggle-status', ServiceController.toggleStatus);
app.post('/admin/api/services/reorder', ServiceController.reorder);
app.delete('/admin/api/services/:id', ServiceController.delete);

// Local server
const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'production' && process.argv[1] && process.argv[1].endsWith('server.js')) {
    app.listen(PORT, () => {
        console.log(`Mail API çalışıyor: http://localhost:${PORT}`);
        console.log(`Admin panel: http://localhost:${PORT}/admin`);
    });
}

// Serverless export
module.exports = serverless(app);
