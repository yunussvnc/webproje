const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../../data');
const contentFile = path.join(dataDir, 'content.json');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

class Content {
    static get() {
        try {
            if (!fs.existsSync(contentFile)) {
                return Content.getDefaultContent();
            }
            const data = fs.readFileSync(contentFile, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error('Error reading content:', error);
            return Content.getDefaultContent();
        }
    }

    static getDefaultContent() {
        return {
            siteTitle: 'CEM AJANS - Güçlü Firmaların Güçlü Reklam Ajansı',
            siteDescription: 'CEM Ajans, markanızın potansiyelini ortaya çıkarmak için yaratıcı ve stratejik çözümler sunar.',
            contactInfo: {
                address: 'İstanbul, Türkiye',
                phone: '0553 639 59 46',
                email: 'info@cemajans.com'
            },
            socialMedia: {
                facebook: '',
                twitter: '',
                instagram: '',
                linkedin: ''
            },
            seo: {
                keywords: 'reklam ajansı, dijital pazarlama, web tasarım, marka danışmanlığı',
                metaDescription: 'CEM Ajans ile markanızı güçlendirin. Dijital pazarlama, web tasarım ve marka danışmanlığı hizmetleri.'
            },
            lastUpdated: new Date().toISOString()
        };
    }

    static update(contentData) {
        try {
            const currentContent = Content.get();
            const updatedContent = {
                ...currentContent,
                ...contentData,
                lastUpdated: new Date().toISOString()
            };
            
            fs.writeFileSync(contentFile, JSON.stringify(updatedContent, null, 2));
            return updatedContent;
        } catch (error) {
            console.error('Error updating content:', error);
            throw error;
        }
    }
}

module.exports = Content;
