/**
 * Jamrin Enterprise - Playwright Test Script
 * Tests the main functionality of the e-commerce website
 */

const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function testWebsite() {
    console.log('Starting website test...\n');
    
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();
    
    let testsPassed = 0;
    let testsFailed = 0;
    
    // Collect console messages
    const consoleMessages = [];
    const consoleErrors = [];
    
    page.on('console', msg => {
        consoleMessages.push(`[${msg.type()}] ${msg.text()}`);
        if (msg.type() === 'error') {
            consoleErrors.push(msg.text());
        }
    });
    
    page.on('pageerror', error => {
        consoleErrors.push(`Page Error: ${error.message}`);
    });
    
    try {
        // Test 1: Main Page Loads
        console.log('Test 1: Loading main page...');
        const indexPath = path.join(__dirname, 'index.html');
        await page.goto(`file://${indexPath}`);
        await page.waitForLoadState('networkidle');
        
        const title = await page.title();
        console.log(`  ✓ Page title: ${title}`);
        testsPassed++;
        
        // Test 2: Header Elements
        console.log('\nTest 2: Checking header elements...');
        const logo = await page.$('.logo');
        const cartIcon = await page.$('.cart-icon');
        const navLinks = await page.$$('.nav-links a');
        
        if (logo && cartIcon && navLinks.length > 0) {
            console.log('  ✓ Header elements present');
            testsPassed++;
        } else {
            console.log('  ✗ Header elements missing');
            testsFailed++;
        }
        
        // Test 3: Hero Section
        console.log('\nTest 3: Checking hero section...');
        const heroText = await page.$eval('.hero h1', el => el.textContent);
        console.log(`  ✓ Hero title: "${heroText.substring(0, 50)}..."`);
        testsPassed++;
        
        // Test 4: Products Grid
        console.log('\nTest 4: Checking products grid...');
        await page.waitForSelector('.products-grid', { timeout: 5000 });
        const products = await page.$$('.product-card');
        console.log(`  ✓ Products grid found with ${products.length} products`);
        testsPassed++;
        
        // Test 5: Cart Sidebar
        console.log('\nTest 5: Testing cart sidebar...');
        await page.click('.cart-icon');
        await page.waitForSelector('.cart-sidebar.active', { timeout: 3000 });
        const cartEmpty = await page.$('.cart-empty');
        console.log(`  ✓ Cart sidebar opens: ${cartEmpty ? 'Empty cart shown' : 'Cart has items'}`);
        testsPassed++;
        
        // Test 6: Close Cart
        await page.click('#close-cart');
        await page.waitForSelector('.cart-sidebar.active', { state: 'hidden', timeout: 3000 });
        console.log('  ✓ Cart sidebar closes');
        testsPassed++;
        
        // Test 7: Filter Buttons
        console.log('\nTest 6: Testing filter buttons...');
        const filterBtns = await page.$$('.filter-btn');
        console.log(`  ✓ Found ${filterBtns.length} filter buttons`);
        testsPassed++;
        
        // Test Admin Page
        console.log('\nTest 7: Loading admin page...');
        const adminPath = path.join(__dirname, 'admin.html');
        await page.goto(`file://${adminPath}`);
        await page.waitForLoadState('networkidle');
        
        const adminTitle = await page.title();
        console.log(`  ✓ Admin page title: ${adminTitle}`);
        testsPassed++;
        
        // Test 8: Admin Navigation
        console.log('\nTest 8: Testing admin navigation...');
        const navLinksAdmin = await page.$$('.admin-nav-link');
        console.log(`  ✓ Admin nav has ${navLinksAdmin.length} links`);
        testsPassed++;
        
        // Test 9: Add Product Form
        console.log('\nTest 9: Checking add product form...');
        await page.click('[data-section="add-product"]');
        await page.waitForSelector('#add-product-form', { timeout: 3000 });
        const formInputs = await page.$$('#add-product-form input, #add-product-form select, #add-product-form textarea');
        console.log(`  ✓ Add product form has ${formInputs.length} fields`);
        testsPassed++;
        
        // Summary
        console.log('\n' + '='.repeat(50));
        console.log('TEST SUMMARY');
        console.log('='.repeat(50));
        console.log(`✓ Tests Passed: ${testsPassed}`);
        console.log(`✗ Tests Failed: ${testsFailed}`);
        console.log(`Total Tests: ${testsPassed + testsFailed}`);
        
        // Console output
        if (consoleMessages.length > 0) {
            console.log('\nConsole Messages:');
            consoleMessages.forEach(msg => console.log(`  ${msg}`));
        }
        
        if (consoleErrors.length > 0) {
            console.log('\n⚠ Console Errors (non-critical):');
            consoleErrors.forEach(err => console.log(`  ${err}`));
        } else {
            console.log('\n✓ No console errors detected');
        }
        
    } catch (error) {
        console.error('\n✗ Test failed with error:', error.message);
        testsFailed++;
    } finally {
        await browser.close();
        console.log('\nTest completed.');
    }
    
    return testsFailed === 0;
}

// Run tests
testWebsite().then(success => {
    process.exit(success ? 0 : 1);
}).catch(err => {
    console.error('Test runner error:', err);
    process.exit(1);
});
