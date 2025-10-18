const Contact = require('../models/Contact');
const Service = require('../models/Service');
const Content = require('../models/Content');
const TemplateEngine = require('../utils/templateEngine');

class AdminController {
    static async dashboard(req, res) {
        try {
            const contactStats = Contact.getStats();
            const recentContacts = Contact.getAll()
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 5);
            
            const data = {
                title: 'Dashboard',
                activeMenu: 'dashboard',
                stats: contactStats,
                recentContacts: recentContacts
            };
            
            const html = TemplateEngine.render('dashboard', data);
            res.send(html);
        } catch (error) {
            console.error('Dashboard error:', error);
            res.status(500).send('Internal Server Error');
        }
    }

    static async contacts(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = 10;
            const status = req.query.status || 'all';
            
            let contacts = Contact.getAll();
            
            if (status !== 'all') {
                contacts = contacts.filter(contact => contact.status === status);
            }
            
            const totalContacts = contacts.length;
            const totalPages = Math.ceil(totalContacts / limit);
            const startIndex = (page - 1) * limit;
            const endIndex = startIndex + limit;
            
            const paginatedContacts = contacts.slice(startIndex, endIndex);
            
            const data = {
                title: 'İletişim Mesajları',
                activeMenu: 'contacts',
                contacts: paginatedContacts,
                pagination: {
                    currentPage: page,
                    totalPages: totalPages,
                    hasNext: page < totalPages,
                    hasPrev: page > 1,
                    nextPage: page + 1,
                    prevPage: page - 1
                },
                statusFilter: status
            };
            
            const html = TemplateEngine.render('contacts', data);
            res.send(html);
        } catch (error) {
            console.error('Contacts error:', error);
            res.status(500).send('Internal Server Error');
        }
    }

    static async contactDetail(req, res) {
        try {
            const { id } = req.params;
            const contact = Contact.getById(id);
            
            if (!contact) {
                return res.status(404).send('Contact not found');
            }
            
            const data = {
                title: 'İletişim Detayı',
                activeMenu: 'contacts',
                contact: contact
            };
            
            const html = TemplateEngine.render('contact-detail', data);
            res.send(html);
        } catch (error) {
            console.error('Contact detail error:', error);
            res.status(500).send('Internal Server Error');
        }
    }

    static async services(req, res) {
        try {
            const services = Service.getAll().sort((a, b) => a.order - b.order);
            
            const data = {
                title: 'Hizmetler',
                activeMenu: 'services',
                services: services
            };
            
            const html = TemplateEngine.render('services', data);
            res.send(html);
        } catch (error) {
            console.error('Services error:', error);
            res.status(500).send('Internal Server Error');
        }
    }

    static async serviceForm(req, res) {
        try {
            const { id } = req.params;
            let service = null;
            
            if (id) {
                service = Service.getById(id);
                if (!service) {
                    return res.status(404).send('Service not found');
                }
            }
            
            const data = {
                title: service ? 'Hizmet Düzenle' : 'Yeni Hizmet',
                activeMenu: 'services',
                service: service,
                isEdit: !!service
            };
            
            const html = TemplateEngine.render('service-form', data);
            res.send(html);
        } catch (error) {
            console.error('Service form error:', error);
            res.status(500).send('Internal Server Error');
        }
    }

    // Helper methods
    static getStatusText(status) {
        const statusMap = {
            'new': 'Yeni',
            'read': 'Okundu',
            'replied': 'Yanıtlandı'
        };
        return statusMap[status] || status;
    }

    static formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('tr-TR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

module.exports = AdminController;
