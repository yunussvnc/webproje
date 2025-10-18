const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../../data');
const servicesFile = path.join(dataDir, 'services.json');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

class Service {
    constructor(data) {
        this.id = data.id || Date.now().toString();
        this.title = data.title;
        this.description = data.description;
        this.shortDescription = data.shortDescription;
        this.icon = data.icon;
        this.image = data.image;
        this.features = data.features || [];
        this.isActive = data.isActive !== undefined ? data.isActive : true;
        this.order = data.order || 0;
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }

    static getAll() {
        try {
            if (!fs.existsSync(servicesFile)) {
                return Service.getDefaultServices();
            }
            const data = fs.readFileSync(servicesFile, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error('Error reading services:', error);
            return Service.getDefaultServices();
        }
    }

    static getDefaultServices() {
        return [
            {
                id: '1',
                title: 'Marka Danışmanlığı',
                description: 'Markanızın kimliğini analiz ediyor, değerlerinizi ortaya çıkarıyor ve doğru konumlandırma ile hedef kitlenize net bir mesaj iletiyoruz.',
                shortDescription: 'Marka kimliği analizi ve strateji',
                icon: 'fas fa-lightbulb',
                image: 'resimler/marka.jpg',
                features: ['Marka Kimliği Analizi', 'Stratejik Yol Haritası', 'Bütünsel Marka Tasarımı', 'İletişim ve Lansman Stratejileri'],
                isActive: true,
                order: 1,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: '2',
                title: 'Sosyal Medya Yönetimi',
                description: 'Sosyal medya hesaplarınızı profesyonel olarak yönetiyor, içerik stratejisi geliştiriyor ve etkileşim oranlarınızı artırıyoruz.',
                shortDescription: 'Sosyal medya stratejisi ve yönetim',
                icon: 'fas fa-share-alt',
                image: 'resimler/sosyal-medya.jpg',
                features: ['İçerik Stratejisi', 'Görsel Tasarım', 'Topluluk Yönetimi', 'Analiz ve Raporlama'],
                isActive: true,
                order: 2,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: '3',
                title: 'Web Tasarım ve Geliştirme',
                description: 'Modern, responsive ve kullanıcı dostu web siteleri tasarlıyor ve geliştiriyoruz.',
                shortDescription: 'Modern web tasarım ve geliştirme',
                icon: 'fas fa-code',
                image: 'resimler/web-tasarim.jpg',
                features: ['Responsive Tasarım', 'SEO Optimizasyonu', 'Hızlı Yükleme', 'Mobil Uyumluluk'],
                isActive: true,
                order: 3,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }
        ];
    }

    static getById(id) {
        const services = Service.getAll();
        return services.find(service => service.id === id);
    }

    static save(serviceData) {
        try {
            const services = Service.getAll();
            const service = new Service(serviceData);
            services.push(service);
            
            fs.writeFileSync(servicesFile, JSON.stringify(services, null, 2));
            return service;
        } catch (error) {
            console.error('Error saving service:', error);
            throw error;
        }
    }

    static update(id, serviceData) {
        try {
            const services = Service.getAll();
            const serviceIndex = services.findIndex(service => service.id === id);
            
            if (serviceIndex !== -1) {
                services[serviceIndex] = { ...services[serviceIndex], ...serviceData, id, updatedAt: new Date().toISOString() };
                
                fs.writeFileSync(servicesFile, JSON.stringify(services, null, 2));
                return services[serviceIndex];
            }
            return null;
        } catch (error) {
            console.error('Error updating service:', error);
            throw error;
        }
    }

    static toggleStatus(id) {
        try {
            const services = Service.getAll();
            const serviceIndex = services.findIndex(service => service.id === id);
            
            if (serviceIndex !== -1) {
                services[serviceIndex].isActive = !services[serviceIndex].isActive;
                services[serviceIndex].updatedAt = new Date().toISOString();
                
                fs.writeFileSync(servicesFile, JSON.stringify(services, null, 2));
                return services[serviceIndex];
            }
            return null;
        } catch (error) {
            console.error('Error toggling service status:', error);
            throw error;
        }
    }

    static reorder(serviceIds) {
        try {
            const services = Service.getAll();
            const reorderedServices = serviceIds.map((id, index) => {
                const service = services.find(s => s.id === id);
                if (service) {
                    service.order = index + 1;
                    service.updatedAt = new Date().toISOString();
                }
                return service;
            }).filter(Boolean);
            
            // Add any services not in the reorder list
            const remainingServices = services.filter(service => !serviceIds.includes(service.id));
            reorderedServices.push(...remainingServices);
            
            fs.writeFileSync(servicesFile, JSON.stringify(reorderedServices, null, 2));
            return reorderedServices;
        } catch (error) {
            console.error('Error reordering services:', error);
            throw error;
        }
    }

    static delete(id) {
        try {
            const services = Service.getAll();
            const filteredServices = services.filter(service => service.id !== id);
            
            fs.writeFileSync(servicesFile, JSON.stringify(filteredServices, null, 2));
            return true;
        } catch (error) {
            console.error('Error deleting service:', error);
            throw error;
        }
    }
}

module.exports = Service;
