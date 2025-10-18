const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../../data');
const contactsFile = path.join(dataDir, 'contacts.json');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

class Contact {
    constructor(data) {
        this.id = data.id || Date.now().toString();
        this.name = data.name;
        this.email = data.email;
        this.phone = data.phone;
        this.message = data.message;
        this.status = data.status || 'new'; // new, read, replied
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }

    static save(contactData) {
        try {
            const contacts = Contact.getAll();
            const contact = new Contact(contactData);
            contacts.push(contact);
            
            fs.writeFileSync(contactsFile, JSON.stringify(contacts, null, 2));
            return contact;
        } catch (error) {
            console.error('Error saving contact:', error);
            throw error;
        }
    }

    static getAll() {
        try {
            if (!fs.existsSync(contactsFile)) {
                return [];
            }
            const data = fs.readFileSync(contactsFile, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error('Error reading contacts:', error);
            return [];
        }
    }

    static getById(id) {
        const contacts = Contact.getAll();
        return contacts.find(contact => contact.id === id);
    }

    static updateStatus(id, status) {
        try {
            const contacts = Contact.getAll();
            const contactIndex = contacts.findIndex(contact => contact.id === id);
            
            if (contactIndex !== -1) {
                contacts[contactIndex].status = status;
                contacts[contactIndex].updatedAt = new Date().toISOString();
                
                fs.writeFileSync(contactsFile, JSON.stringify(contacts, null, 2));
                return contacts[contactIndex];
            }
            return null;
        } catch (error) {
            console.error('Error updating contact status:', error);
            throw error;
        }
    }

    static markAsRead(ids) {
        try {
            const contacts = Contact.getAll();
            const updatedContacts = contacts.map(contact => {
                if (ids.includes(contact.id)) {
                    contact.status = 'read';
                    contact.updatedAt = new Date().toISOString();
                }
                return contact;
            });
            
            fs.writeFileSync(contactsFile, JSON.stringify(updatedContacts, null, 2));
            return updatedContacts.filter(contact => ids.includes(contact.id));
        } catch (error) {
            console.error('Error marking contacts as read:', error);
            throw error;
        }
    }

    static getStats() {
        const contacts = Contact.getAll();
        return {
            total: contacts.length,
            new: contacts.filter(c => c.status === 'new').length,
            read: contacts.filter(c => c.status === 'read').length,
            replied: contacts.filter(c => c.status === 'replied').length
        };
    }

    static delete(id) {
        try {
            const contacts = Contact.getAll();
            const filteredContacts = contacts.filter(contact => contact.id !== id);
            
            fs.writeFileSync(contactsFile, JSON.stringify(filteredContacts, null, 2));
            return true;
        } catch (error) {
            console.error('Error deleting contact:', error);
            throw error;
        }
    }
}

module.exports = Contact;
