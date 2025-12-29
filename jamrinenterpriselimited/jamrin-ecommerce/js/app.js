/**
 * Jamrin Enterprise - Main Application JavaScript
 * Handles product display, cart functionality, wishlist, search, and WhatsApp checkout
 */

// Configuration
const STORAGE_KEYS = {
    PRODUCTS: 'jamrin_products',
    CART: 'jamrin_cart',
    WISHLIST: 'jamrin_wishlist',
    RECENTLY_VIEWED: 'jamrin_recently_viewed'
};

// WhatsApp number (format: country code + number without +)
const WHATSAPP_NUMBER = '254724203507';

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    loadProducts();
    setupCartEvents();
    setupWishlistEvents();
    setupFilterButtons();
    setupSearch();
    setupWishlist();
    setupSort();
    setupNewsletter();
    setupFAQ();
    loadRecentlyViewed();
    updateCartBadge();
    updateWishlistBadge();
    animateOnScroll();
}

/**
 * Load and display products
 */
function loadProducts(category = 'all', searchTerm = '', sortBy = 'default') {
    let products = getProducts();
    const grid = document.getElementById('products-grid');
    const noProducts = document.getElementById('no-products');
    
    if (!products || products.length === 0) {
        grid.innerHTML = '';
        noProducts.style.display = 'block';
        document.getElementById('recently-viewed-section').style.display = 'none';
        return;
    }
    
    // Filter by category
    if (category !== 'all') {
        products = products.filter(p => p.category === category);
    }
    
    // Filter by search term
    if (searchTerm) {
        const term = searchTerm.toLowerCase();
        products = products.filter(p => 
            p.name.toLowerCase().includes(term) || 
            p.description.toLowerCase().includes(term) ||
            p.category.toLowerCase().includes(term)
        );
    }
    
    // Sort products
    switch(sortBy) {
        case 'price-low':
            products.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            products.sort((a, b) => b.price - a.price);
            break;
        case 'name':
            products.sort((a, b) => a.name.localeCompare(b.name));
            break;
    }
    
    if (products.length === 0) {
        grid.innerHTML = '';
        noProducts.style.display = 'block';
        return;
    }
    
    noProducts.style.display = 'none';
    grid.innerHTML = products.map(product => createProductCard(product)).join('');
    
    setupProductCardEvents();
}

/**
 * Create HTML for a product card
 */
function createProductCard(product) {
    const statusClass = product.status === 'in-stock' ? 'in-stock' : 'out-of-stock';
    const statusText = product.status === 'in-stock' ? 'In Stock' : 'Out of Stock';
    
    return `
        <div class="product-card" data-product-id="${product.id}">
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
                <span class="product-badge ${statusClass}">${statusText}</span>
                <button class="wishlist-btn" onclick="toggleWishlist('${product.id}')" title="Add to Wishlist">
                    <i class="far fa-heart"></i>
                </button>
            </div>
            <div class="product-info">
                <span class="product-category">${formatCategory(product.category)}</span>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description || 'No description available'}</p>
                <div class="product-footer">
                    <span class="product-price">${formatPrice(product.price)}</span>
                    <button class="add-to-cart-btn" data-product-id="${product.id}" title="Add to Cart">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
}

/**
 * Setup event listeners for product cards
 */
function setupProductCardEvents() {
    // Add to cart buttons
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = btn.dataset.productId;
            addToCart(productId);
        });
    });
    
    // Wishlist buttons
    document.querySelectorAll('.wishlist-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = btn.closest('.product-card').dataset.productId;
            toggleWishlist(productId);
        });
    });
    
    // Product card click for modal
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', () => {
            const productId = card.dataset.productId;
            const product = getProducts().find(p => p.id === productId);
            if (product) {
                addToRecentlyViewed(productId);
                openProductModal(product);
            }
        });
    });
}

/**
 * Open product detail modal
 */
function openProductModal(product) {
    const modal = document.getElementById('product-modal');
    const modalBody = document.getElementById('modal-body');
    const statusClass = product.status === 'in-stock' ? 'in-stock' : 'out-of-stock';
    const statusText = product.status === 'in-stock' ? 'In Stock' : 'Out of Stock';
    const isWishlisted = isInWishlist(product.id);
    
    modalBody.innerHTML = `
        <div class="modal-image">
            <img src="${product.image}" alt="${product.name}">
        </div>
        <div class="modal-details">
            <span class="modal-category">${formatCategory(product.category)}</span>
            <h2>${product.name}</h2>
            <p class="modal-description">${product.description || 'No description available'}</p>
            <p class="modal-price">${formatPrice(product.price)}</p>
            <span class="product-badge ${statusClass}">${statusText}</span>
            <div class="modal-actions">
                <button class="btn btn-primary add-to-cart-modal" data-product-id="${product.id}">
                    <i class="fas fa-cart-plus"></i> Add to Cart
                </button>
                <button class="btn btn-whatsapp buy-now-btn" data-product-id="${product.id}">
                    <i class="fab fa-whatsapp"></i> Buy via WhatsApp
                </button>
            </div>
            <div class="modal-wishlist">
                <button class="btn btn-secondary modal-wishlist-btn ${isWishlisted ? 'active' : ''}" onclick="toggleWishlist('${product.id}')">
                    <i class="${isWishlisted ? 'fas' : 'far'} fa-heart"></i>
                    ${isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                </button>
            </div>
        </div>
    `;
    
    modal.classList.add('active');
    
    // Add event listeners
    document.querySelector('.add-to-cart-modal').addEventListener('click', () => {
        addToCart(product.id);
        closeModal();
    });
    
    document.querySelector('.buy-now-btn').addEventListener('click', () => {
        buyNowViaWhatsApp(product);
    });
}

/**
 * Close product modal
 */
function closeModal() {
    document.getElementById('product-modal').classList.remove('active');
}

/**
 * Setup filter buttons
 */
function setupFilterButtons() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            loadProducts(btn.dataset.category, getSearchTerm(), getSortBy());
        });
    });
}

/**
 * Setup search functionality
 */
function setupSearch() {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    
    searchBtn.addEventListener('click', () => {
        loadProducts(getActiveCategory(), searchInput.value.trim(), getSortBy());
    });
    
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            loadProducts(getActiveCategory(), searchInput.value.trim(), getSortBy());
        }
    });
    
    // Live search
    let searchTimeout;
    searchInput.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            loadProducts(getActiveCategory(), searchInput.value.trim(), getSortBy());
        }, 300);
    });
}

function getSearchTerm() {
    return document.getElementById('search-input').value.trim();
}

function getActiveCategory() {
    const activeBtn = document.querySelector('.filter-btn.active');
    return activeBtn ? activeBtn.dataset.category : 'all';
}

function getSortBy() {
    const sortSelect = document.getElementById('sort-select');
    return sortSelect ? sortSelect.value : 'default';
}

/**
 * Setup sort functionality
 */
function setupSort() {
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            loadProducts(getActiveCategory(), getSearchTerm(), sortSelect.value);
        });
    }
}

/**
 * Cart functionality
 */
function getCart() {
    const cart = localStorage.getItem(STORAGE_KEYS.CART);
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
}

function addToCart(productId) {
    const products = getProducts();
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        showToast('Product not found!', 'error');
        return;
    }
    
    if (product.status !== 'in-stock') {
        showToast('This product is out of stock!', 'error');
        return;
    }
    
    let cart = getCart();
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }
    
    saveCart(cart);
    updateCartBadge();
    renderCartItems();
    showToast('Added to cart!');
    
    openCart();
}

function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== productId);
    saveCart(cart);
    updateCartBadge();
    renderCartItems();
    showToast('Removed from cart');
}

function updateQuantity(productId, change) {
    let cart = getCart();
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        item.quantity += change;
        
        if (item.quantity <= 0) {
            removeFromCart(productId);
            return;
        }
        
        saveCart(cart);
        renderCartItems();
        updateCartBadge();
    }
}

function getCartTotal() {
    const cart = getCart();
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function updateCartBadge() {
    const cart = getCart();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const badge = document.getElementById('cart-badge');
    badge.textContent = totalItems;
    
    if (totalItems > 0) {
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

function renderCartItems() {
    const cart = getCart();
    const cartItemsContainer = document.getElementById('cart-items');
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="cart-empty">
                <i class="fas fa-shopping-basket"></i>
                <p>Your cart is empty</p>
            </div>
        `;
        return;
    }
    
    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">${formatPrice(item.price)}</div>
                <div class="cart-item-quantity">
                    <button class="qty-btn" onclick="updateQuantity('${item.id}', -1)">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="qty-value">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity('${item.id}', 1)">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </div>
            <button class="remove-item" onclick="removeFromCart('${item.id}')">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
    
    document.getElementById('cart-total-price').textContent = formatPrice(getCartTotal());
}

function setupCartEvents() {
    const cartIcon = document.getElementById('cart-icon');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');
    const closeCart = document.getElementById('close-cart');
    const checkoutBtn = document.getElementById('checkout-btn');
    const modalOverlay = document.getElementById('modal-overlay');
    const closeModalBtn = document.getElementById('close-modal');
    
    cartIcon.addEventListener('click', openCart);
    closeCart.addEventListener('click', closeCartSidebar);
    cartOverlay.addEventListener('click', closeCartSidebar);
    checkoutBtn.addEventListener('click', checkoutViaWhatsApp);
    modalOverlay.addEventListener('click', closeModal);
    closeModalBtn.addEventListener('click', closeModal);
}

function openCart() {
    document.getElementById('cart-sidebar').classList.add('active');
    document.getElementById('cart-overlay').classList.add('active');
    renderCartItems();
}

function closeCartSidebar() {
    document.getElementById('cart-sidebar').classList.remove('active');
    document.getElementById('cart-overlay').classList.remove('active');
}

/**
 * Wishlist functionality
 */
function getWishlist() {
    const wishlist = localStorage.getItem(STORAGE_KEYS.WISHLIST);
    return wishlist ? JSON.parse(wishlist) : [];
}

function saveWishlist(wishlist) {
    localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
}

function isInWishlist(productId) {
    const wishlist = getWishlist();
    return wishlist.includes(productId);
}

function toggleWishlist(productId) {
    let wishlist = getWishlist();
    const index = wishlist.indexOf(productId);
    
    if (index > -1) {
        wishlist.splice(index, 1);
        showToast('Removed from wishlist');
    } else {
        wishlist.push(productId);
        showToast('Added to wishlist!');
    }
    
    saveWishlist(wishlist);
    updateWishlistBadge();
    renderWishlistItems();
    
    // Update wishlist buttons
    document.querySelectorAll('.wishlist-btn').forEach(btn => {
        const card = btn.closest('.product-card');
        if (card && card.dataset.productId === productId) {
            const icon = btn.querySelector('i');
            if (index > -1) {
                icon.classList.remove('fas');
                icon.classList.add('far');
            } else {
                icon.classList.remove('far');
                icon.classList.add('fas');
            }
        }
    });
}

function updateWishlistBadge() {
    const wishlist = getWishlist();
    const badge = document.getElementById('wishlist-badge');
    badge.textContent = wishlist.length;
    
    if (wishlist.length > 0) {
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

function renderWishlistItems() {
    const wishlist = getWishlist();
    const products = getProducts();
    const container = document.getElementById('wishlist-items');
    
    const wishlistProducts = products.filter(p => wishlist.includes(p.id));
    
    if (wishlistProducts.length === 0) {
        container.innerHTML = `
            <div class="wishlist-empty">
                <i class="far fa-heart"></i>
                <p>Your wishlist is empty</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = wishlistProducts.map(product => `
        <div class="wishlist-item">
            <div class="wishlist-item-image">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="wishlist-item-details">
                <div class="wishlist-item-name">${product.name}</div>
                <div class="wishlist-item-price">${formatPrice(product.price)}</div>
            </div>
            <button class="remove-wishlist" onclick="toggleWishlist('${product.id}')">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
}

function setupWishlistEvents() {
    const wishlistIcon = document.getElementById('wishlist-icon');
    const wishlistSidebar = document.getElementById('wishlist-sidebar');
    const wishlistOverlay = document.getElementById('wishlist-overlay');
    const closeWishlist = document.getElementById('close-wishlist');
    
    wishlistIcon.addEventListener('click', () => {
        wishlistSidebar.classList.add('active');
        wishlistOverlay.classList.add('active');
        renderWishlistItems();
    });
    
    closeWishlist.addEventListener('click', closeWishlistSidebar);
    wishlistOverlay.addEventListener('click', closeWishlistSidebar);
}

function closeWishlistSidebar() {
    document.getElementById('wishlist-sidebar').classList.remove('active');
    document.getElementById('wishlist-overlay').classList.remove('active');
}

function setupWishlist() {
    updateWishlistBadge();
}

/**
 * Recently viewed functionality
 */
function getRecentlyViewed() {
    const viewed = localStorage.getItem(STORAGE_KEYS.RECENTLY_VIEWED);
    return viewed ? JSON.parse(viewed) : [];
}

function saveRecentlyViewed(viewed) {
    localStorage.setItem(STORAGE_KEYS.RECENTLY_VIEWED, JSON.stringify(viewed.slice(0, 8)));
}

function addToRecentlyViewed(productId) {
    let viewed = getRecentlyViewed();
    const index = viewed.indexOf(productId);
    
    if (index > -1) {
        viewed.splice(index, 1);
    }
    
    viewed.unshift(productId);
    saveRecentlyViewed(viewed);
}

function loadRecentlyViewed() {
    const viewed = getRecentlyViewed();
    const products = getProducts();
    const section = document.getElementById('recently-viewed-section');
    const container = document.getElementById('recently-viewed-grid');
    
    const viewedProducts = products.filter(p => viewed.includes(p.id)).slice(0, 4);
    
    if (viewedProducts.length === 0) {
        section.style.display = 'none';
        return;
    }
    
    section.style.display = 'block';
    container.innerHTML = viewedProducts.map(product => `
        <div class="recently-viewed-card product-card" onclick="viewProduct('${product.id}')">
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
            </div>
            <div class="product-info">
                <span class="product-category">${formatCategory(product.category)}</span>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-price">${formatPrice(product.price)}</p>
            </div>
        </div>
    `).join('');
}

function viewProduct(productId) {
    const product = getProducts().find(p => p.id === productId);
    if (product) {
        addToRecentlyViewed(productId);
        openProductModal(product);
    }
}

/**
 * Newsletter setup
 */
function setupNewsletter() {
    const form = document.getElementById('newsletter-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = form.querySelector('input[type="email"]').value;
            if (email) {
                showToast('Thanks for subscribing!');
                form.reset();
            }
        });
    }
}

/**
 * FAQ setup
 */
function setupFAQ() {
    document.querySelectorAll('.faq-question').forEach(question => {
        question.addEventListener('click', () => {
            const item = question.parentElement;
            const isActive = item.classList.contains('active');
            
            // Close all
            document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));
            
            // Open clicked
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });
}

/**
 * WhatsApp checkout functionality
 */
function checkoutViaWhatsApp() {
    const cart = getCart();
    
    if (cart.length === 0) {
        showToast('Your cart is empty!', 'error');
        return;
    }
    
    const message = buildWhatsAppMessage(cart);
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    
    window.open(whatsappUrl, '_blank');
}

function buyNowViaWhatsApp(product) {
    const message = buildWhatsAppMessage([{
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: 1
    }]);
    
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    
    window.open(whatsappUrl, '_blank');
}

function buildWhatsAppMessage(cart) {
    let message = `Hello Jamrin Enterprise Ltd,\n\n`;
    message += `I would like to order the following items:\n\n`;
    
    cart.forEach(item => {
        message += `• ${item.name} x ${item.quantity} - ${formatPrice(item.price * item.quantity)}\n`;
    });
    
    message += `\nTotal: ${formatPrice(getCartTotal())}\n\n`;
    message += `Please confirm availability and provide payment instructions.\n\n`;
    message += `Thank you!`;
    
    return message;
}

/**
 * Product storage functions
 */
function getProducts() {
    const products = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return products ? JSON.parse(products) : [];
}

/**
 * Scroll animations
 */
function animateOnScroll() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, { threshold: 0.1 });
    
    document.querySelectorAll('.product-card, .testimonial-card, .feature').forEach(el => {
        observer.observe(el);
    });
}

/**
 * Utility functions
 */
function formatPrice(price) {
    return 'KES ' + new Intl.NumberFormat('en-KE').format(price);
}

function formatCategory(category) {
    const categoryNames = {
        'laptops': 'Laptop',
        'desktops': 'Desktop',
        'security': 'Security System'
    };
    return categoryNames[category] || category;
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    
    toastMessage.textContent = message;
    toast.className = 'toast active';
    
    if (type === 'error') {
        toast.querySelector('i').className = 'fas fa-times-circle';
        toast.querySelector('i').style.color = '#ef4444';
    } else {
        toast.querySelector('i').className = 'fas fa-check-circle';
        toast.querySelector('i').style.color = '#10b981';
    }
    
    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}

// Make functions globally accessible
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.closeModal = closeModal;
window.toggleWishlist = toggleWishlist;
window.viewProduct = viewProduct;
