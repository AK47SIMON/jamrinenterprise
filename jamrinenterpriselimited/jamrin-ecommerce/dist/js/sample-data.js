/**
 * Jamrin Enterprise - Sample Data Initialization
 * Run this script to add sample products to your website
 * 
 * To use: Open this file in a browser console or create an HTML file that includes this script
 */

// Sample products based on the provided images
const sampleProducts = [
    {
        id: generateId(),
        name: "HP EliteBook 840 G10",
        category: "laptops",
        price: 96000,
        status: "in-stock",
        image: "images/Screenshot_20251229-095310.png",
        description: "14-inch Business Laptop, Intel Core i5, 16GB RAM, 512GB SSD, Windows 11 Pro. Perfect for professionals needing reliability and performance."
    },
    {
        id: generateId(),
        name: "Dell OptiPlex 7000 Tower",
        category: "desktops",
        price: 85000,
        status: "in-stock",
        image: "images/Screenshot_20251229-095326.png",
        description: "High-performance desktop computer with Intel Core i7, 32GB RAM, 1TB SSD. Ideal for business and creative work."
    },
    {
        id: generateId(),
        name: "Hikvision DS-2CE16D0T-IRPF Bullet Camera",
        category: "security",
        price: 2800,
        status: "in-stock",
        image: "images/Screenshot_20251229-095355.png",
        description: "1080p HD Bullet Camera with IR night vision up to 20m. Weatherproof IP67 rating for outdoor surveillance."
    },
    {
        id: generateId(),
        name: "Hikvision Dome Camera",
        category: "security",
        price: 3200,
        status: "in-stock",
        image: "images/Screenshot_20251229-095359.png",
        description: "1080p Dome Security Camera with 2.8mm lens. Vandal-proof design with IR up to 20m for indoor/outdoor use."
    },
    {
        id: generateId(),
        name: "HP ProBook 450 G10",
        category: "laptops",
        price: 78000,
        status: "in-stock",
        image: "images/Screenshot_20251229-095409.png",
        description: "15.6-inch Business Laptop, Intel Core i5, 8GB RAM, 256GB SSD. Durable design with enhanced security features."
    },
    {
        id: generateId(),
        name: "Dell Vostro 3681 Desktop",
        category: "desktops",
        price: 65000,
        status: "in-stock",
        image: "images/Screenshot_20251229-095441.png",
        description: "Compact desktop with Intel Core i5, 16GB RAM, 512GB SSD. Space-saving design perfect for small offices."
    },
    {
        id: generateId(),
        name: "Hikvision PTZ Camera",
        category: "security",
        price: 18500,
        status: "in-stock",
        image: "images/Screenshot_20251229-095457.png",
        description: "PTZ Dome Camera with 4x optical zoom, 1080p resolution. Pan-tilt-zoom functionality for flexible surveillance coverage."
    },
    {
        id: generateId(),
        name: "Dell OptiPlex Small Form Factor",
        category: "desktops",
        price: 72000,
        status: "in-stock",
        image: "images/Screenshot_20251229-095513.png",
        description: "Compact desktop PC, Intel Core i5, 16GB RAM, 512GB SSD. Energy-efficient design with full performance."
    }
];

function generateId() {
    return 'prod_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function initializeSampleData() {
    // Check if products already exist
    const existingProducts = localStorage.getItem('jamrin_products');
    
    if (existingProducts && JSON.parse(existingProducts).length > 0) {
        console.log('Products already exist. Skipping initialization.');
        return { success: false, message: 'Products already exist' };
    }
    
    // Save sample products
    localStorage.setItem('jamrin_products', JSON.stringify(sampleProducts));
    
    console.log('Sample products initialized successfully!');
    console.log(`Added ${sampleProducts.length} products.`);
    
    return { success: true, count: sampleProducts.length };
}

// Auto-initialize if run in browser context
if (typeof window !== 'undefined') {
    initializeSampleData();
}
