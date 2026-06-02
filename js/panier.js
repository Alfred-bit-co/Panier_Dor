// Panier d'Or - Gestion du panier avec localStorage

class PanierManager {
    constructor() {
        this.cart = this.loadCart();
        this.init();
    }

    sanitize(str) {
        if (!str) return '';
        return String(str).replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }

    loadCart() {
        try {
            const savedCart = localStorage.getItem('panierDorCart');
            if (savedCart) {
                const parsed = JSON.parse(savedCart);
                if (Array.isArray(parsed)) {
                    return parsed.map(item => ({
                        ...item,
                        name: this.sanitize(item.name),
                        quantity: Math.max(1, parseInt(item.quantity) || 1),
                        price: Math.max(0, parseInt(item.price) || 0)
                    }));
                }
            }
        } catch (e) {
            console.error('Erreur chargement panier:', e);
        }
        return [];
    }

    saveCart() {
        try {
            localStorage.setItem('panierDorCart', JSON.stringify(this.cart));
            this.updateCartDisplay();
        } catch (e) {
            console.error('Erreur sauvegarde panier:', e);
        }
    }

    addToCart(product) {
        if (!product || !product.id || !product.name || product.price === undefined) {
            console.error('Produit invalide');
            return;
        }

        const existingProduct = this.cart.find(item => item.id === product.id);
        
        if (existingProduct) {
            existingProduct.quantity += 1;
        } else {
            this.cart.push({
                id: product.id,
                name: this.sanitize(product.name),
                price: parseInt(product.price),
                category: product.category || 'general',
                image: product.image || 'img/placeholder.jpg',
                quantity: 1
            });
        }
        
        this.saveCart();
        this.showNotification(`${this.sanitize(product.name)} ajouté au panier !`);
    }

    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.saveCart();
    }

    updateQuantity(productId, newQuantity) {
        const product = this.cart.find(item => item.id === productId);
        if (product) {
            newQuantity = parseInt(newQuantity);
            if (isNaN(newQuantity) || newQuantity <= 0) {
                this.removeFromCart(productId);
            } else {
                product.quantity = Math.min(newQuantity, 99);
                this.saveCart();
            }
        }
    }

    getTotalItems() {
        return this.cart.reduce((total, item) => total + item.quantity, 0);
    }

    getTotalPrice() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    getCart() {
        return [...this.cart];
    }

    clearCart() {
        this.cart = [];
        this.saveCart();
    }

    updateCartDisplay() {
        const cartCountElements = document.querySelectorAll('#cartCount');
        const totalItems = this.getTotalItems();
        
        cartCountElements.forEach(element => {
            if (element) element.textContent = totalItems;
        });
    }

    initCartShortcut() {
        document.querySelectorAll('.cart-icon').forEach(icon => {
            icon.setAttribute('role', 'button');
            icon.setAttribute('tabindex', '0');
            icon.setAttribute('aria-label', 'Voir le panier');

            const openCart = () => {
                if (!window.location.pathname.endsWith('commandes.html')) {
                    window.location.href = 'commandes.html';
                }
            };

            icon.addEventListener('click', openCart);
            icon.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openCart();
                }
            });
        });
    }

    initThemeToggle() {
        const savedTheme = localStorage.getItem('panierDorTheme');
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');

        document.documentElement.setAttribute('data-theme', initialTheme);

        document.querySelectorAll('.nav-icons').forEach(navIcons => {
            if (navIcons.querySelector('.theme-toggle')) return;

            const toggle = document.createElement('button');
            toggle.type = 'button';
            toggle.className = 'theme-toggle';
            toggle.setAttribute('aria-label', 'Changer le thème');
            navIcons.insertBefore(toggle, navIcons.querySelector('.menu-toggle'));

            const renderIcon = () => {
                const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
                toggle.innerHTML = `<i class="fas ${isDark ? 'fa-sun' : 'fa-moon'}" aria-hidden="true"></i>`;
                toggle.setAttribute('title', isDark ? 'Mode clair' : 'Mode sombre');
            };

            toggle.addEventListener('click', () => {
                const current = document.documentElement.getAttribute('data-theme') || 'light';
                const next = current === 'dark' ? 'light' : 'dark';
                document.documentElement.setAttribute('data-theme', next);
                localStorage.setItem('panierDorTheme', next);
                renderIcon();
            });

            renderIcon();
        });
    }

    initWhatsAppFloating() {
        if (document.querySelector('.whatsapp-float')) return;

        const link = document.createElement('a');
        link.className = 'whatsapp-float';
        link.href = 'https://wa.me/22890180508';
        link.target = '_blank';
        link.rel = 'noopener';
        link.setAttribute('aria-label', 'Commander sur WhatsApp');
        link.innerHTML = '<i class="fab fa-whatsapp" aria-hidden="true"></i>';
        document.body.appendChild(link);
    }

    showNotification(message) {
        const existing = document.querySelector('.toast-notification');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.className = 'toast-notification';
        notification.innerHTML = `
            <i class="fas fa-check-circle" aria-hidden="true"></i>
            <span>${this.sanitize(message)}</span>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    init() {
        this.updateCartDisplay();
        this.initCartShortcut();
        this.initThemeToggle();
        this.initWhatsAppFloating();
        
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideOutRight {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
}

const panierManager = new PanierManager();
window.panierManager = panierManager;
