// ============================================================
//  Panier d'Or — boutique.js  (version corrigée & améliorée)
// ============================================================

let currentFilter = 'all';
let currentSearch = '';

// ── Fallback SVG inline — ne dépend d'aucun fichier local ───
const FALLBACK_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'%3E%3Crect width='300' height='300' fill='%23f5f0e8'/%3E%3Ccircle cx='150' cy='130' r='50' fill='%231a4d3e22'/%3E%3Cpath d='M125 125 Q150 95 175 125 Q190 142 172 160 Q155 178 150 183 Q145 178 128 160 Q110 142 125 125Z' fill='%231a4d3e' opacity='0.25'/%3E%3Ctext x='150' y='230' font-size='13' text-anchor='middle' fill='%231a4d3e99' font-family='Arial' font-weight='bold'%3EPanier d'Or%3C/text%3E%3C/svg%3E";

// ── Sécurisation HTML ───────────────────────────────────────
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function getCategoryLabel(category) {
    const labels = {
        alimentation: 'Alimentation',
        boissons: 'Boissons',
        bureau: 'Fournitures',
        hygiene: 'Hygiène',
        epicerie: 'Épicerie'
    };
    return labels[category] || 'Produit';
}

// ── Construction d'une carte produit (sans badge) ───────────
function buildCard(product) {
    const price = product.price.toLocaleString('fr-FR');
    const name  = escapeHtml(product.name);
    const img   = escapeHtml(product.image || FALLBACK_SVG);
    const categoryLabel = escapeHtml(getCategoryLabel(product.category));

    return `
    <div class="product-card" data-id="${product.id}">
        <div class="product-img-wrap">
            <img
                src="${img}"
                alt="${name}"
                class="product-image"
                loading="lazy"
                onerror="this.onerror=null;this.src='${FALLBACK_SVG}'"
            >
        </div>
        <div class="product-info">
            <span class="product-category">${categoryLabel}</span>
            <h3 class="product-title">${name}</h3>
            <p class="product-price">${price} <span class="currency">FCFA</span></p>
            <button
                class="add-to-cart"
                data-id="${product.id}"
                data-name="${name}"
                data-price="${product.price}"
                data-category="${product.category}"
                data-image="${img}"
                aria-label="Ajouter ${name} au panier"
            >
                <i class="fas fa-cart-plus" aria-hidden="true"></i> Ajouter
            </button>
        </div>
    </div>`;
}

// ── Rendu de la grille ───────────────────────────────────────
function loadProducts() {
    const container = document.getElementById('productsGrid');
    if (!container) return;

    const filtered = filterProducts(currentFilter, currentSearch);

    // Compteur de résultats
    updateResultCount(filtered.length);

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search-minus" aria-hidden="true"></i>
                <p>Aucun produit trouvé pour <strong>"${escapeHtml(currentSearch)}"</strong></p>
                <button onclick="resetSearch()" class="btn-reset">Réinitialiser</button>
            </div>`;
        return;
    }

    container.innerHTML = filtered.map(buildCard).join('');

    // Événements "Ajouter au panier"
    container.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const product = {
                id:       parseInt(btn.dataset.id),
                name:     btn.dataset.name,
                price:    parseInt(btn.dataset.price),
                category: btn.dataset.category,
                image:    btn.dataset.image,
            };
            if (window.panierManager) {
                window.panierManager.addToCart(product);
                animateCartBtn(btn);
            }
        });
    });

    // Animation d'apparition au scroll
    initScrollAnimation();
}

// ── Feedback visuel bouton après ajout ──────────────────────
function animateCartBtn(btn) {
    btn.classList.add('added');
    btn.setAttribute('aria-live', 'polite');
    btn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i> Ajouté';
    setTimeout(() => {
        btn.classList.remove('added');
        btn.innerHTML = '<i class="fas fa-cart-plus" aria-hidden="true"></i> Ajouter';
    }, 1500);
}

// ── Réinitialiser la recherche ───────────────────────────────
function resetSearch() {
    currentSearch = '';
    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.value = '';
    loadProducts();
}

// ── Compteur de résultats ────────────────────────────────────
function updateResultCount(count) {
    let counter = document.getElementById('resultCount');
    if (!counter) {
        counter = document.createElement('p');
        counter.id = 'resultCount';
        counter.className = 'result-count';
        const controls = document.querySelector('.shop-controls');
        if (controls) controls.after(counter);
    }
    if (count > 0) {
        const activeFilter = currentFilter === 'all' ? 'toutes catégories' : getCategoryLabel(currentFilter).toLowerCase();
        counter.textContent = `${count} produit${count > 1 ? 's' : ''} disponible${count > 1 ? 's' : ''} - ${activeFilter}`;
    } else {
        counter.textContent = '';
    }
}

// ── Filtres + recherche ─────────────────────────────────────
function initFilters() {
    const filterBtns  = document.querySelectorAll('.filter-btn');
    const searchInput = document.getElementById('searchInput');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            loadProducts();
            document.getElementById('productsGrid')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });

    if (searchInput) {
        let timeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                currentSearch = e.target.value.trim();
                loadProducts();
            }, 300);
        });

        // Escape pour vider la recherche
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') resetSearch();
        });
    }
}

// ── Paramètre URL ?category=xxx ─────────────────────────────
function getUrlParams() {
    const params   = new URLSearchParams(window.location.search);
    const category = params.get('category');
    const valid    = ['alimentation', 'boissons', 'bureau', 'hygiene', 'epicerie'];
    if (category && valid.includes(category)) {
        currentFilter = category;
        setTimeout(() => {
            const btn = document.querySelector(`.filter-btn[data-filter="${category}"]`);
            if (btn) {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            }
        }, 100);
    }
}

// ── Menu mobile ─────────────────────────────────────────────
function initMobileMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks   = document.querySelector('.nav-links');
    if (!menuToggle || !navLinks) return;

    const toggleMenu = () => {
        const isOpen = navLinks.classList.toggle('active');
        menuToggle.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
    };

    menuToggle.addEventListener('click', toggleMenu);
    menuToggle.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleMenu();
        }
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => navLinks.classList.remove('active'));
    });
}

// ── Bouton retour en haut ────────────────────────────────────
function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;
    window.addEventListener('scroll', () => {
        btn.classList.toggle('show', window.scrollY > 300);
    });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ── Animation scroll des cartes ─────────────────────────────
function initScrollAnimation() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });

    document.querySelectorAll('.product-card:not(.visible)').forEach(el => observer.observe(el));
}

// ── Init principale ──────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    getUrlParams();
    loadProducts();
    initFilters();
    initMobileMenu();
    initBackToTop();
});
