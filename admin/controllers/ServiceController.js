const Service = require('../models/Service');

class ServiceController {
    static async getAll(req, res) {
        try {
            const services = Service.getAll().sort((a, b) => a.order - b.order);
            res.json({
                ok: true,
                data: services
            });
        } catch (error) {
            console.error('Get services error:', error);
            res.status(500).json({
                ok: false,
                message: 'Sunucu hatası'
            });
        }
    }

    static async getById(req, res) {
        try {
            const { id } = req.params;
            const service = Service.getById(id);
            
            if (!service) {
                return res.status(404).json({
                    ok: false,
                    message: 'Hizmet bulunamadı'
                });
            }
            
            res.json({
                ok: true,
                data: service
            });
        } catch (error) {
            console.error('Get service error:', error);
            res.status(500).json({
                ok: false,
                message: 'Sunucu hatası'
            });
        }
    }

    static async create(req, res) {
        try {
            const { title, description, shortDescription, icon, image, features } = req.body;
            
            if (!title || !description) {
                return res.status(400).json({
                    ok: false,
                    message: 'Başlık ve açıklama alanları zorunludur'
                });
            }
            
            const service = Service.save({
                title,
                description,
                shortDescription: shortDescription || '',
                icon: icon || 'fas fa-star',
                image: image || '',
                features: Array.isArray(features) ? features : []
            });
            
            res.status(201).json({
                ok: true,
                message: 'Hizmet başarıyla oluşturuldu',
                data: service
            });
        } catch (error) {
            console.error('Create service error:', error);
            res.status(500).json({
                ok: false,
                message: 'Sunucu hatası'
            });
        }
    }

    static async update(req, res) {
        try {
            const { id } = req.params;
            const updateData = req.body;
            
            const service = Service.update(id, updateData);
            
            if (!service) {
                return res.status(404).json({
                    ok: false,
                    message: 'Hizmet bulunamadı'
                });
            }
            
            res.json({
                ok: true,
                message: 'Hizmet güncellendi',
                data: service
            });
        } catch (error) {
            console.error('Update service error:', error);
            res.status(500).json({
                ok: false,
                message: 'Sunucu hatası'
            });
        }
    }

    static async toggleStatus(req, res) {
        try {
            const { id } = req.params;
            const service = Service.toggleStatus(id);
            
            if (!service) {
                return res.status(404).json({
                    ok: false,
                    message: 'Hizmet bulunamadı'
                });
            }
            
            res.json({
                ok: true,
                message: `Hizmet ${service.isActive ? 'aktif' : 'pasif'} edildi`,
                data: service
            });
        } catch (error) {
            console.error('Toggle status error:', error);
            res.status(500).json({
                ok: false,
                message: 'Sunucu hatası'
            });
        }
    }

    static async reorder(req, res) {
        try {
            const { serviceIds } = req.body;
            
            if (!Array.isArray(serviceIds) || serviceIds.length === 0) {
                return res.status(400).json({
                    ok: false,
                    message: 'Geçersiz hizmet ID listesi'
                });
            }
            
            const services = Service.reorder(serviceIds);
            
            res.json({
                ok: true,
                message: 'Hizmet sıralaması güncellendi',
                data: services
            });
        } catch (error) {
            console.error('Reorder services error:', error);
            res.status(500).json({
                ok: false,
                message: 'Sunucu hatası'
            });
        }
    }

    static async delete(req, res) {
        try {
            const { id } = req.params;
            const success = Service.delete(id);
            
            if (!success) {
                return res.status(404).json({
                    ok: false,
                    message: 'Hizmet bulunamadı'
                });
            }
            
            res.json({
                ok: true,
                message: 'Hizmet silindi'
            });
        } catch (error) {
            console.error('Delete service error:', error);
            res.status(500).json({
                ok: false,
                message: 'Sunucu hatası'
            });
        }
    }
}

module.exports = ServiceController;
