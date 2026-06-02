// Panier d'Or - Script principal (ACCUEIL - VERSION CORRIGÉE)

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// Image placeholder SVG intégrée (utilisée si l'image du produit est manquante)
const PLACEHOLDER_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%231a4d3e'/%3E%3Ctext x='100' y='100' font-size='14' text-anchor='middle' fill='%23d4af37' font-family='Arial'%3EImage%3C/text%3E%3Ctext x='100' y='120' font-size='12' text-anchor='middle' fill='%23ffffff' font-family='Arial'%3Edisponible%3C/text%3E%3Ctext x='100' y='140' font-size='12' text-anchor='middle' fill='%23ffffff' font-family='Arial'%3Ebientôt%3C/text%3E%3C/svg%3E";

// Fonction pour vérifier si une image est valide
function getValidImage(image) {
    if (image && image !== '' && image !== 'undefined' && image !== 'null' && image.startsWith('http')) {
        return image;
    }
    return PLACEHOLDER_SVG;
}

let productsLoaded = false;

function loadPopularProducts() {
    const container = document.getElementById('popularProducts');
    if (!container) {
        console.log('Container popularProducts non trouvé');
        return;
    }
    
    // Vérifier si les produits sont disponibles
    if (typeof allProducts === 'undefined' || !allProducts || allProducts.length === 0) {
        console.log('Attente du chargement des produits...');
        container.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Chargement...</div>';
        setTimeout(loadPopularProducts, 500);
        return;
    }
    
    if (productsLoaded) return;
    productsLoaded = true;
    
    // Prendre les 8 premiers produits
    const popular = allProducts.slice(0, 8);
    
    if (!popular || popular.length === 0) {
        container.innerHTML = '<p style="text-align:center">Aucun produit disponible</p>';
        return;
    }
    
    let html = '';
    for (let i = 0; i < popular.length; i++) {
        const p = popular[i];
        // Vérification CRUCIALE de l'image
        const productImage = getValidImage(p.image);
        
        html += `
            <div class="product-card">
                <img src="${productImage}" alt="${escapeHtml(p.name)}" class="product-image" loading="lazy">
                <div class="product-info">
                    <h3 class="product-title">${escapeHtml(p.name)}</h3>
                    <p class="product-price">${p.price.toLocaleString()} FCFA</p>
                    <button class="add-to-cart" data-id="${p.id}" data-name="${escapeHtml(p.name)}" data-price="${p.price}" data-category="${p.category}" data-image="${productImage}">
                        <i class="fas fa-shopping-cart"></i> Ajouter
                    </button>
                </div>
            </div>
        `;
    }
    
    container.innerHTML = html;
    
    // Attacher les événements
    const buttons = document.querySelectorAll('#popularProducts .add-to-cart');
    for (let i = 0; i < buttons.length; i++) {
        buttons[i].addEventListener('click', function(e) {
            e.stopPropagation();
            const product = {
                id: parseInt(this.dataset.id),
                name: this.dataset.name,
                price: parseInt(this.dataset.price),
                category: this.dataset.category,
                image: this.dataset.image
            };
            if (window.panierManager) {
                window.panierManager.addToCart(product);
            }
        });
    }
}

function initMobileMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', function() {
            navLinks.classList.toggle('active');
        });
        
        const links = document.querySelectorAll('.nav-links a');
        for (let i = 0; i < links.length; i++) {
            links[i].addEventListener('click', function() {
                navLinks.classList.remove('active');
            });
        }
    }
}

function initBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');
    if (!backToTopBtn) return;
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 300) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });
    
    backToTopBtn.addEventListener('click', function() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

function initScrollAnimation() {
    const elements = document.querySelectorAll('.category-card, .product-card, .welcome-content, .history-content');
    
    for (let i = 0; i < elements.length; i++) {
        elements[i].style.opacity = '0';
        elements[i].style.transform = 'translateY(30px)';
        elements[i].style.transition = 'all 0.6s ease';
    }
    
    const observer = new IntersectionObserver(function(entries) {
        for (let i = 0; i < entries.length; i++) {
            if (entries[i].isIntersecting) {
                entries[i].target.style.opacity = '1';
                entries[i].target.style.transform = 'translateY(0)';
            }
        }
    }, { threshold: 0.1 });
    
    for (let i = 0; i < elements.length; i++) {
        observer.observe(elements[i]);
    }
}

function initCategories() {
    const categories = document.querySelectorAll('.category-card');
    for (let i = 0; i < categories.length; i++) {
        categories[i].addEventListener('click', function() {
            const action = this.dataset.action;
            const category = this.dataset.category;
            if (action === 'orders') {
                window.location.href = 'commandes.html';
            } else if (category) {
                window.location.href = 'boutique.html?category=' + category;
            }
        });
    }
}

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM chargé - initialisation');
    loadPopularProducts();
    initMobileMenu();
    initBackToTop();
    initScrollAnimation();
    initCategories();
});
