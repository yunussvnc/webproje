const Contact = require('../models/Contact');

class ContactController {
    static async create(req, res) {
        try {
            const { name, email, phone, message } = req.body;
            
            if (!name || !email || !message) {
                return res.status(400).json({
                    ok: false,
                    message: 'Ad, e-posta ve mesaj alanları zorunludur'
                });
            }
            
            const contact = Contact.save({
                name,
                email,
                phone: phone || '',
                message
            });
            
            res.status(201).json({
                ok: true,
                message: 'Mesajınız başarıyla gönderildi',
                data: contact
            });
        } catch (error) {
            console.error('Contact creation error:', error);
            res.status(500).json({
                ok: false,
                message: 'Sunucu hatası'
            });
        }
    }

    static async getAll(req, res) {
        try {
            const contacts = Contact.getAll();
            res.json({
                ok: true,
                data: contacts
            });
        } catch (error) {
            console.error('Get contacts error:', error);
            res.status(500).json({
                ok: false,
                message: 'Sunucu hatası'
            });
        }
    }

    static async getById(req, res) {
        try {
            const { id } = req.params;
            const contact = Contact.getById(id);
            
            if (!contact) {
                return res.status(404).json({
                    ok: false,
                    message: 'İletişim mesajı bulunamadı'
                });
            }
            
            res.json({
                ok: true,
                data: contact
            });
        } catch (error) {
            console.error('Get contact error:', error);
            res.status(500).json({
                ok: false,
                message: 'Sunucu hatası'
            });
        }
    }

    static async updateStatus(req, res) {
        try {
            const { id } = req.params;
            const { status } = req.body;
            
            if (!['new', 'read', 'replied'].includes(status)) {
                return res.status(400).json({
                    ok: false,
                    message: 'Geçersiz durum'
                });
            }
            
            const contact = Contact.updateStatus(id, status);
            
            if (!contact) {
                return res.status(404).json({
                    ok: false,
                    message: 'İletişim mesajı bulunamadı'
                });
            }
            
            res.json({
                ok: true,
                message: 'Durum güncellendi',
                data: contact
            });
        } catch (error) {
            console.error('Update status error:', error);
            res.status(500).json({
                ok: false,
                message: 'Sunucu hatası'
            });
        }
    }

    static async markAsRead(req, res) {
        try {
            const { ids } = req.body;
            
            if (!Array.isArray(ids) || ids.length === 0) {
                return res.status(400).json({
                    ok: false,
                    message: 'Geçersiz ID listesi'
                });
            }
            
            const contacts = Contact.markAsRead(ids);
            
            res.json({
                ok: true,
                message: `${contacts.length} mesaj okundu olarak işaretlendi`,
                data: contacts
            });
        } catch (error) {
            console.error('Mark as read error:', error);
            res.status(500).json({
                ok: false,
                message: 'Sunucu hatası'
            });
        }
    }

    static async delete(req, res) {
        try {
            const { id } = req.params;
            const success = Contact.delete(id);
            
            if (!success) {
                return res.status(404).json({
                    ok: false,
                    message: 'İletişim mesajı bulunamadı'
                });
            }
            
            res.json({
                ok: true,
                message: 'Mesaj silindi'
            });
        } catch (error) {
            console.error('Delete contact error:', error);
            res.status(500).json({
                ok: false,
                message: 'Sunucu hatası'
            });
        }
    }

    static async getStats(req, res) {
        try {
            const stats = Contact.getStats();
            res.json({
                ok: true,
                data: stats
            });
        } catch (error) {
            console.error('Get stats error:', error);
            res.status(500).json({
                ok: false,
                message: 'Sunucu hatası'
            });
        }
    }
}

module.exports = ContactController;
