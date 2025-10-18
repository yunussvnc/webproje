const fs = require('fs');
const path = require('path');

class TemplateEngine {
    static render(templateName, data = {}) {
        try {
            // Read layout template
            const layoutPath = path.join(__dirname, '../views/layout.html');
            let layout = fs.readFileSync(layoutPath, 'utf8');
            
            // Read specific template
            const templatePath = path.join(__dirname, `../views/${templateName}.html`);
            let template = fs.readFileSync(templatePath, 'utf8');
            
            // Replace placeholders in layout
            layout = layout.replace('{{title}}', data.title || 'Admin Panel');
            layout = layout.replace('{{activeMenu}}', data.activeMenu || '');
            layout = layout.replace('{{body}}', template);
            
            // Replace data placeholders in template
            Object.keys(data).forEach(key => {
                const placeholder = new RegExp(`{{${key}}}`, 'g');
                if (typeof data[key] === 'object') {
                    layout = layout.replace(placeholder, JSON.stringify(data[key]));
                } else {
                    layout = layout.replace(placeholder, data[key] || '');
                }
            });
            
            return layout;
        } catch (error) {
            console.error('Template rendering error:', error);
            return '<h1>Template Error</h1><p>Sayfa yüklenirken bir hata oluştu.</p>';
        }
    }
}

module.exports = TemplateEngine;
