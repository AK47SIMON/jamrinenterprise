/**
 * Jamrin Enterprise - Admin Panel JavaScript
 * Handles product management with Cloudinary image storage and authentication
 */

// Configuration
const STORAGE_KEYS = {
    PRODUCTS: 'jamrin_products',
    ADMIN: 'jamrin_admin'
};

// Default admin credentials
const DEFAULT_ADMIN = {
    username: 'admin',
    password: 'jamrin2025'
};

// Cloudinary configuration
const CLOUDINARY_CONFIG = {
    cloudName: 'dbhvcwfkk',
    uploadPreset: 'jamrin_products'
};

// Initialize admin panel
document.addEventListener('DOMContentLoaded', () => {
    initializeAdmin();
});

function initializeAdmin() {
    checkAuth();
    setupLoginForm();
    setupNavigation();
    setupAddProductForm();
    setupEditForm();
    setupImageUpload();
    setupPasswordForm();
    updateCurrentDate();
}

/**
 * Authentication Functions
 */
function checkAuth() {
    const adminData = localStorage.getItem(STORAGE_KEYS.ADMIN);
    
    if (adminData) {
        const admin = JSON.parse(adminData);
        if (admin.isLoggedIn && admin.sessionExpiry > Date.now()) {
            showAdminPanel();
            return;
        }
    }
    
    showLoginModal();
}

function showLoginModal() {
    document.getElementById('login-modal').style.display = 'flex';
    document.getElementById('admin-header').style.display = 'none';
    document.getElementById('admin-layout').style.display = 'none';
}

function showAdminPanel() {
    document.getElementById('login-modal').style.display = 'none';
    document.getElementById('admin-header').style.display = 'block';
    document.getElementById('admin-layout').style.display = 'flex';
    loadAdminProducts();
    loadRecentProducts();
    updateStats();
}

function setupLoginForm() {
    const form = document.getElementById('login-form');
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const username = document.getElementById('admin-username').value;
        const password = document.getElementById('admin-password').value;
        const errorDiv = document.getElementById('login-error');
        
        // Get or initialize admin data
        let adminData = localStorage.getItem(STORAGE_KEYS.ADMIN);
        let admin = adminData ? JSON.parse(adminData) : { username: DEFAULT_ADMIN.username, password: DEFAULT_ADMIN.password };
        
        // Check credentials
        if (username === admin.username && password === admin.password) {
            // Set session
            const sessionData = {
                isLoggedIn: true,
                username: username,
                sessionExpiry: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
            };
            localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(sessionData));
            
            errorDiv.textContent = '';
            showAdminPanel();
            showToast('Welcome back, ' + username + '!');
        } else {
            errorDiv.textContent = 'Invalid username or password';
            showToast('Login failed!', 'error');
        }
    });
    
    // Logout button
    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEYS.ADMIN);
        showLoginModal();
        showToast('Logged out successfully');
        document.getElementById('login-form').reset();
    });
}

function changePassword() {
    document.getElementById('password-modal').classList.add('active');
}

function closePasswordModal() {
    document.getElementById('password-modal').classList.remove('active');
    document.getElementById('password-form').reset();
}

function setupPasswordForm() {
    const form = document.getElementById('password-form');
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const currentPassword = document.getElementById('current-password').value;
        const newPassword = document.getElementById('new-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        
        // Get current admin data
        let adminData = localStorage.getItem(STORAGE_KEYS.ADMIN);
        let admin = adminData ? JSON.parse(adminData) : { username: DEFAULT_ADMIN.username, password: DEFAULT_ADMIN.password };
        
        // Verify current password
        if (currentPassword !== admin.password) {
            showToast('Current password is incorrect!', 'error');
            return;
        }
        
        // Verify new password
        if (newPassword !== confirmPassword) {
            showToast('New passwords do not match!', 'error');
            return;
        }
        
        if (newPassword.length < 6) {
            showToast('Password must be at least 6 characters!', 'error');
            return;
        }
        
        // Update password
        admin.password = newPassword;
        localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(admin));
        
        closePasswordModal();
        showToast('Password changed successfully!');
    });
    
    // Close modal events
    document.getElementById('password-modal-overlay').addEventListener('click', closePasswordModal);
    document.getElementById('password-close-modal').addEventListener('click', closePasswordModal);
}

function updateCurrentDate() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('current-date').textContent = now.toLocaleDateString('en-US', options);
}

/**
 * Setup navigation between sections
 */
function setupNavigation() {
    document.querySelectorAll('.admin-nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;
            
            // Update active nav link
            document.querySelectorAll('.admin-nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Show corresponding section
            document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
            document.getElementById(`section-${section}`).classList.add('active');
            
            // Update stats when showing products section
            if (section === 'products') {
                updateStats();
            }
        });
    });
}

/**
 * Load and display products in admin table
 */
function loadAdminProducts() {
    const products = getProducts();
    const tableBody = document.getElementById('admin-products-table');
    const noProducts = document.getElementById('no-products-admin');
    
    if (!products || products.length === 0) {
        tableBody.innerHTML = '';
        noProducts.classList.add('active');
        return;
    }
    
    noProducts.classList.remove('active');
    tableBody.innerHTML = products.map(product => `
        <tr>
            <td>
                <div class="admin-table-image">
                    <img src="${product.image}" alt="${product.name}">
                </div>
            </td>
            <td>${product.name}</td>
            <td>${formatCategory(product.category)}</td>
            <td>${formatPrice(product.price)}</td>
            <td>
                <span class="status-badge ${product.status}">${product.status === 'in-stock' ? 'In Stock' : 'Out of Stock'}</span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-secondary btn-sm" onclick="editProduct('${product.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteProduct('${product.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    updateStats();
}

/**
 * Load recent products for dashboard
 */
function loadRecentProducts() {
    const products = getProducts();
    const container = document.getElementById('recent-products-list');
    
    if (!products || products.length === 0) {
        container.innerHTML = '<p class="no-data">No products yet</p>';
        return;
    }
    
    const recentProducts = products.slice(-4).reverse();
    container.innerHTML = recentProducts.map(product => `
        <div class="recent-product-item">
            <img src="${product.image}" alt="${product.name}">
            <div class="recent-product-info">
                <span class="recent-product-name">${product.name}</span>
                <span class="recent-product-price">${formatPrice(product.price)}</span>
            </div>
        </div>
    `).join('');
}

/**
 * Setup add product form
 */
function setupAddProductForm() {
    const form = document.getElementById('add-product-form');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const submitBtn = document.getElementById('submit-btn');
        const originalText = submitBtn.innerHTML;
        
        // Validate image
        const imageUrl = document.getElementById('product-image-url').value;
        if (!imageUrl) {
            showToast('Please upload a product image!', 'error');
            return;
        }
        
        // Disable button and show loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
        
        try {
            const product = {
                id: generateId(),
                name: document.getElementById('product-name').value,
                category: document.getElementById('product-category').value,
                price: parseFloat(document.getElementById('product-price').value),
                status: document.getElementById('product-status').value,
                image: imageUrl,
                description: document.getElementById('product-description').value,
                createdAt: new Date().toISOString()
            };
            
            const products = getProducts();
            products.push(product);
            saveProducts(products);
            
            showToast('Product added successfully!');
            resetForm();
            loadAdminProducts();
            loadRecentProducts();
            
            // Switch to products view
            document.querySelector('[data-section="products"]').click();
            
        } catch (error) {
            console.error('Error adding product:', error);
            showToast('Error adding product. Please try again.', 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    });
}

/**
 * Setup edit form
 */
function setupEditForm() {
    const form = document.getElementById('edit-product-form');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const productId = document.getElementById('edit-product-id').value;
        const imageUrl = document.getElementById('edit-product-image-url').value;
        
        if (!imageUrl) {
            showToast('Please upload a product image!', 'error');
            return;
        }
        
        const products = getProducts();
        const productIndex = products.findIndex(p => p.id === productId);
        
        if (productIndex === -1) {
            showToast('Product not found!', 'error');
            return;
        }
        
        products[productIndex] = {
            ...products[productIndex],
            name: document.getElementById('edit-product-name').value,
            category: document.getElementById('edit-product-category').value,
            price: parseFloat(document.getElementById('edit-product-price').value),
            status: document.getElementById('edit-product-status').value,
            image: imageUrl,
            description: document.getElementById('edit-product-description').value,
            updatedAt: new Date().toISOString()
        };
        
        saveProducts(products);
        showToast('Product updated successfully!');
        closeEditModal();
        loadAdminProducts();
        loadRecentProducts();
    });
    
    // Close modal events
    document.getElementById('edit-modal-overlay').addEventListener('click', closeEditModal);
    document.getElementById('edit-close-modal').addEventListener('click', closeEditModal);
}

/**
 * Setup image upload with Cloudinary widget
 */
function setupImageUpload() {
    const uploadArea = document.getElementById('image-upload-area');
    const imageInput = document.getElementById('product-image-url');
    
    const widgetConfig = {
        cloudName: CLOUDINARY_CONFIG.cloudName,
        uploadPreset: CLOUDINARY_CONFIG.uploadPreset,
        sources: ['local', 'camera', 'url'],
        multiple: false,
        maxFiles: 1,
        maxFileSize: 10000000,
        clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp'],
        cropping: false,
        showSkipCropButton: true,
        styles: {
            palette: {
                window: '#0f3b8c',
                windowBorder: '#90a0b3',
                tabIcon: '#ffffff',
                menuIcons: '#0094c7',
                textDark: '#000000',
                textLight: '#FFFFFF',
                link: '#53ad9d',
                action: '#8F5DA5',
                inProgress: '#0194c7',
                complete: '#53ad9d',
                error: '#c43737',
                sourceBg: '#e4ebf1'
            }
        }
    };
    
    let myWidget = cloudinary.createUploadWidget(widgetConfig, (error, result) => {
        if (!error && result && result.event === 'success') {
            const imageUrl = result.info.secure_url;
            
            document.getElementById('preview-img').src = imageUrl;
            document.getElementById('image-preview').style.display = 'block';
            document.getElementById('image-upload-area').style.display = 'none';
            
            imageInput.value = imageUrl;
            
            showToast('Image uploaded successfully!');
        }
    });
    
    uploadArea.addEventListener('click', () => myWidget.open());
    
    document.getElementById('remove-image').addEventListener('click', () => {
        document.getElementById('image-preview').style.display = 'none';
        document.getElementById('image-upload-area').style.display = 'block';
        imageInput.value = '';
    });
}

/**
 * Setup edit image upload
 */
function setupEditImageUpload() {
    const uploadArea = document.getElementById('edit-image-upload-area');
    const imageInput = document.getElementById('edit-product-image-url');
    
    const widgetConfig = {
        cloudName: CLOUDINARY_CONFIG.cloudName,
        uploadPreset: CLOUDINARY_CONFIG.uploadPreset,
        sources: ['local', 'camera', 'url'],
        multiple: false,
        maxFiles: 1,
        maxFileSize: 10000000,
        clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp'],
        cropping: false,
        showSkipCropButton: true
    };
    
    let myWidget = cloudinary.createUploadWidget(widgetConfig, (error, result) => {
        if (!error && result && result.event === 'success') {
            const imageUrl = result.info.secure_url;
            
            document.getElementById('edit-preview-img').src = imageUrl;
            document.getElementById('edit-image-preview').style.display = 'block';
            document.getElementById('edit-image-upload-area').style.display = 'none';
            
            imageInput.value = imageUrl;
            
            showToast('Image uploaded successfully!');
        }
    });
    
    uploadArea.addEventListener('click', () => myWidget.open());
    
    document.getElementById('edit-remove-image').addEventListener('click', () => {
        document.getElementById('edit-image-preview').style.display = 'none';
        document.getElementById('edit-image-upload-area').style.display = 'block';
        imageInput.value = '';
    });
}

/**
 * Edit product
 */
function editProduct(productId) {
    const products = getProducts();
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        showToast('Product not found!', 'error');
        return;
    }
    
    document.getElementById('edit-product-id').value = product.id;
    document.getElementById('edit-product-name').value = product.name;
    document.getElementById('edit-product-category').value = product.category;
    document.getElementById('edit-product-price').value = product.price;
    document.getElementById('edit-product-status').value = product.status;
    document.getElementById('edit-product-description').value = product.description || '';
    document.getElementById('edit-product-image-url').value = product.image;
    
    document.getElementById('edit-preview-img').src = product.image;
    document.getElementById('edit-image-preview').style.display = 'block';
    document.getElementById('edit-image-upload-area').style.display = 'none';
    
    document.getElementById('edit-modal').classList.add('active');
}

/**
 * Close edit modal
 */
function closeEditModal() {
    document.getElementById('edit-modal').classList.remove('active');
}

/**
 * Delete product
 */
function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
        return;
    }
    
    let products = getProducts();
    products = products.filter(p => p.id !== productId);
    saveProducts(products);
    
    showToast('Product deleted successfully!');
    loadAdminProducts();
    loadRecentProducts();
}

/**
 * Reset add product form
 */
function resetForm() {
    document.getElementById('add-product-form').reset();
    document.getElementById('image-preview').style.display = 'none';
    document.getElementById('image-upload-area').style.display = 'block';
    document.getElementById('product-image-url').value = '';
}

/**
 * Update statistics
 */
function updateStats() {
    const products = getProducts();
    
    document.getElementById('total-products').textContent = products.length;
    document.getElementById('total-laptops').textContent = products.filter(p => p.category === 'laptops').length;
    document.getElementById('total-desktops').textContent = products.filter(p => p.category === 'desktops').length;
    document.getElementById('total-security').textContent = products.filter(p => p.category === 'security').length;
}

/**
 * Export products data
 */
function exportProducts() {
    const products = getProducts();
    const dataStr = JSON.stringify(products, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'jamrin-products-export.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showToast('Products exported successfully!');
}

/**
 * Clear all data
 */
function clearAllData() {
    if (!confirm('Are you sure you want to delete ALL products? This cannot be undone!')) {
        return;
    }
    
    localStorage.removeItem('jamrin_products');
    showToast('All products cleared!');
    loadAdminProducts();
    loadRecentProducts();
}

/**
 * Load sample data
 */
function loadSampleData() {
    const sampleProducts = [
        {
            id: generateId(),
            name: "HP EliteBook 840 G10",
            category: "laptops",
            price: 96000,
            status: "in-stock",
            image: "images/Screenshot_20251229-095310.png",
            description: "14-inch Business Laptop, Intel Core i5, 16GB RAM, 512GB SSD, Windows 11 Pro."
        },
        {
            id: generateId(),
            name: "Dell OptiPlex 7000 Tower",
            category: "desktops",
            price: 85000,
            status: "in-stock",
            image: "images/Screenshot_20251229-095326.png",
            description: "High-performance desktop computer with Intel Core i7, 32GB RAM, 1TB SSD."
        },
        {
            id: generateId(),
            name: "Hikvision DS-2CE16D0T-IRPF",
            category: "security",
            price: 2800,
            status: "in-stock",
            image: "images/Screenshot_20251229-095355.png",
            description: "1080p HD Bullet Camera with IR night vision up to 20m."
        },
        {
            id: generateId(),
            name: "Hikvision Dome Camera",
            category: "security",
            price: 3200,
            status: "in-stock",
            image: "images/Screenshot_20251229-095359.png",
            description: "1080p Dome Security Camera with 2.8mm lens."
        },
        {
            id: generateId(),
            name: "HP ProBook 450 G10",
            category: "laptops",
            price: 78000,
            status: "in-stock",
            image: "images/Screenshot_20251229-095409.png",
            description: "15.6-inch Business Laptop, Intel Core i5, 8GB RAM, 256GB SSD."
        },
        {
            id: generateId(),
            name: "Dell Vostro 3681 Desktop",
            category: "desktops",
            price: 65000,
            status: "in-stock",
            image: "images/Screenshot_20251229-095441.png",
            description: "Compact desktop with Intel Core i5, 16GB RAM, 512GB SSD."
        },
        {
            id: generateId(),
            name: "Hikvision PTZ Camera",
            category: "security",
            price: 18500,
            status: "in-stock",
            image: "images/Screenshot_20251229-095457.png",
            description: "PTZ Dome Camera with 4x optical zoom."
        },
        {
            id: generateId(),
            name: "Dell OptiPlex SFF",
            category: "desktops",
            price: 72000,
            status: "in-stock",
            image: "images/Screenshot_20251229-095513.png",
            description: "Compact desktop PC, Intel Core i5, 16GB RAM, 512GB SSD."
        }
    ];
    
    localStorage.setItem('jamrin_products', JSON.stringify(sampleProducts));
    showToast('Sample products loaded successfully!');
    loadAdminProducts();
    loadRecentProducts();
}

/**
 * Product storage functions
 */
function getProducts() {
    const products = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return products ? JSON.parse(products) : [];
}

function saveProducts(products) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
}

/**
 * Utility functions
 */
function generateId() {
    return 'prod_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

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
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.closeEditModal = closeEditModal;
window.showAddProduct = function() {
    document.querySelector('[data-section="add-product"]').click();
};
window.resetForm = resetForm;
window.changePassword = changePassword;
window.closePasswordModal = closePasswordModal;
window.exportProducts = exportProducts;
window.clearAllData = clearAllData;
window.loadSampleData = loadSampleData;
