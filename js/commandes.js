// Panier d'Or - Script des commandes

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

function displayCart() {
    const cartContainer = document.getElementById('cartItemsList');
    const totalItemsSpan = document.getElementById('totalItems');
    const totalPriceSpan = document.getElementById('totalPrice');
    const cartItemsCountSpan = document.getElementById('cartItemsCount');
    
    if (!cartContainer) return;
    
    const cart = window.panierManager.getCart();
    
    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Votre panier est vide</p>
                <a href="boutique.html" class="checkout-btn" style="display: inline-block; margin-top: 1rem;">Découvrir nos produits</a>
            </div>
        `;
        if (totalItemsSpan) totalItemsSpan.textContent = '0';
        if (totalPriceSpan) totalPriceSpan.textContent = '0 FCFA';
        if (cartItemsCountSpan) cartItemsCountSpan.textContent = '0';
        return;
    }
    
    cartContainer.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.name}" class="cart-item-image" loading="lazy" onerror="this.src='img/placeholder.jpg'">
            <div class="cart-item-details">
                <div class="cart-item-title">${escapeHtml(item.name)}</div>
                <div class="cart-item-price">${item.price.toLocaleString()} FCFA</div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" data-action="decrease" data-id="${item.id}">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" data-action="increase" data-id="${item.id}">+</button>
                </div>
                <div class="remove-item" data-id="${item.id}">
                    <i class="fas fa-trash"></i> Supprimer
                </div>
            </div>
        </div>
    `).join('');
    
    const totalItems = window.panierManager.getTotalItems();
    const totalPrice = window.panierManager.getTotalPrice();
    
    if (totalItemsSpan) totalItemsSpan.textContent = totalItems;
    if (totalPriceSpan) totalPriceSpan.textContent = `${totalPrice.toLocaleString()} FCFA`;
    if (cartItemsCountSpan) cartItemsCountSpan.textContent = totalItems;
    
    document.querySelectorAll('.quantity-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const action = btn.dataset.action;
            const id = parseInt(btn.dataset.id);
            const item = cart.find(i => i.id === id);
            
            if (action === 'increase') {
                window.panierManager.updateQuantity(id, item.quantity + 1);
            } else if (action === 'decrease') {
                window.panierManager.updateQuantity(id, item.quantity - 1);
            }
            displayCart();
        });
    });
    
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            window.panierManager.removeFromCart(id);
            displayCart();
        });
    });
}

function initDeliveryMethodListener() {
    const deliveryMethod = document.getElementById('deliveryMethod');
    const addressField = document.getElementById('addressField');
    const addressInput = document.getElementById('address');
    
    if (deliveryMethod && addressField) {
        deliveryMethod.addEventListener('change', function() {
            if (this.value === 'gozem') {
                addressField.style.display = 'block';
                if (addressInput) addressInput.required = true;
            } else {
                addressField.style.display = 'none';
                if (addressInput) addressInput.required = false;
            }
        });
    }
}

function initCheckout() {
    const checkoutBtn = document.getElementById('checkoutBtn');
    const modal = document.getElementById('checkoutModal');
    const closeModal = document.querySelector('.close-modal');
    const orderForm = document.getElementById('orderForm');
    
    if (!checkoutBtn) return;
    
    checkoutBtn.addEventListener('click', () => {
        const cart = window.panierManager.getCart();
        if (cart.length === 0) {
            window.panierManager.showNotification('Votre panier est vide');
            return;
        }
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    });
    
    if (closeModal) {
        closeModal.addEventListener('click', () => {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        });
    }
    
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }
    });
    
    if (orderForm) {
        orderForm.addEventListener('submit', (e) => {
            e.preventDefault();
            submitOrder();
        });
    }
}

function submitOrder() {
    const nom = document.getElementById('nom').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const deliveryMethod = document.getElementById('deliveryMethod').value;
    const address = document.getElementById('address') ? document.getElementById('address').value.trim() : '';
    const addressDetails = document.getElementById('addressDetails') ? document.getElementById('addressDetails').value.trim() : '';
    
    const cart = window.panierManager.getCart();
    const totalPrice = window.panierManager.getTotalPrice();
    const deliveryPrice = deliveryMethod === 'gozem' ? 2000 : 0;
    const finalPrice = totalPrice + deliveryPrice;
    
    if (!nom || !email || !phone || !deliveryMethod) {
        window.panierManager.showNotification('Veuillez remplir tous les champs obligatoires');
        return;
    }
    
    if (deliveryMethod === 'gozem' && !address) {
        window.panierManager.showNotification('Veuillez indiquer votre adresse de livraison');
        return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        window.panierManager.showNotification('Email invalide');
        return;
    }
    
    let message = `🛒 *NOUVELLE COMMANDE PANIER D'OR*\n\n`;
    message += `👤 *Client:* ${escapeHtml(nom)}\n`;
    message += `📧 *Email:* ${escapeHtml(email)}\n`;
    message += `📱 *Téléphone:* ${phone}\n`;
    message += `🚚 *Livraison:* ${deliveryMethod === 'gozem' ? '🚗 Gozem (NB: le prix varie en fonction de votre location)'
     : '🏪 Retrait boutique'}\n`;
    
    if (deliveryMethod === 'gozem') {
        message += `📍 *Adresse:* ${escapeHtml(address)}\n`;
        if (addressDetails) message += `📌 *Complément:* ${escapeHtml(addressDetails)}\n`;
    }
    
    message += `\nDÉTAILS DE LA COMMANDE\n`;
    message += `━━━━━━━━━━━━━━━━━━━━\n`;
    
    cart.forEach(item => {
        message += `▸ ${escapeHtml(item.name)}\n`;
        message += `   ${item.quantity} × ${item.price.toLocaleString()} = ${(item.price * item.quantity).toLocaleString()} FCFA\n\n`;
    });
    
    message += `━━━━━━━━━━━━━━━━━━━━\n`;
    message += `Sous-total: ${totalPrice.toLocaleString()} FCFA\n`;
    if (deliveryMethod === 'gozem') message += `*Livraison:* 2000 FCFA\n`;
    message += `*TOTAL:* ${finalPrice.toLocaleString()} FCFA\n\n`;
    message += `Merci pour votre commande !\n`;
    message += `Contact: +228 90 18 05 08`;
    
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/22890180508?text=${encodedMessage}`, '_blank');
    
    window.panierManager.clearCart();
    
    const modal = document.getElementById('checkoutModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }
    
    document.getElementById('orderForm').reset();
    const addressField = document.getElementById('addressField');
    if (addressField) addressField.style.display = 'none';
    
    window.panierManager.showNotification('Commande envoyée !');
    displayCart();
}

function initClearCart() {
    const clearCartBtn = document.getElementById('clearCartBtn');
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', () => {
            if (confirm('Vider le panier ?')) {
                window.panierManager.clearCart();
                displayCart();
                window.panierManager.showNotification('Panier vidé');
            }
        });
    }
}

function initMobileMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
        
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }
}

function initBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');
    if (!backToTopBtn) return;
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });
    
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    displayCart();
    initCheckout();
    initClearCart();
    initMobileMenu();
    initBackToTop();
    initDeliveryMethodListener();
});