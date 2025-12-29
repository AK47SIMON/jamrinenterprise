# Jamrin Enterprise E-commerce Website

A modern, responsive e-commerce website for Jamrin Enterprise Ltd, featuring an admin panel for product management, Cloudinary for free image storage, and WhatsApp checkout integration.

## Features

- **Customer Features:**
  - Browse products by category (Laptops, Desktops, Security Systems)
  - Search and filter products
  - Shopping cart with quantity management
  - Quick product details view
  - Direct WhatsApp checkout

- **Admin Panel:**
  - Add new products with image upload
  - Edit existing products
  - Delete products
  - View product statistics
  - Dashboard with category counts

- **Technical Features:**
  - Fully responsive design (mobile, tablet, desktop)
  - Local storage for data persistence
  - Cloudinary for free image hosting
  - WhatsApp API integration for checkout
  - No backend server required

## Project Structure

```
jamrin-ecommerce/
├── index.html          # Main shopping page
├── admin.html          # Admin panel
├── css/
│   └── styles.css      # All styles
├── js/
│   ├── app.js          # Customer-facing functionality
│   ├── admin.js        # Admin panel functionality
│   └── sample-data.js  # Sample product data
└── images/             # Product images
```

## Setup Instructions

### 1. Basic Setup (No Configuration Required)

Simply open `index.html` in your web browser to view the website. The website uses localStorage to store products, so your data will persist in your browser.

### 2. Adding Sample Products

To add the sample products based on your images:
1. Open `index.html` in a web browser
2. Press F12 to open Developer Tools
3. Go to Console tab
4. Copy and paste the contents of `js/sample-data.js`
5. Press Enter to initialize sample data

Or create a temporary HTML file:
```html
<!DOCTYPE html>
<html>
<head><title>Setup</title></head>
<body>
    <h1>Setting up sample data...</h1>
    <script src="js/sample-data.js"></script>
</body>
</html>
```

### 3. Cloudinary Setup (For Image Uploads)

The admin panel uses Cloudinary for free image hosting. To enable image uploads:

1. **Create a free Cloudinary account:**
   - Go to [cloudinary.com](https://cloudinary.com)
   - Sign up for free
   - Get your cloud name from the dashboard

2. **Create an upload preset:**
   - Go to Settings → Upload
   - Add upload preset
   - Set signing mode to "Unsigned"
   - Note the preset name

3. **Configure the admin panel:**
   - Edit `js/admin.js`
   - Update the Cloudinary config:
   ```javascript
   const CLOUDINARY_CONFIG = {
       cloudName: 'your-cloud-name',
       uploadPreset: 'your-upload-preset'
   };
   ```

### 4. WhatsApp Number Setup

To change the WhatsApp number for orders:

1. Edit `js/app.js`
2. Update the WhatsApp number:
   ```javascript
   const WHATSAPP_NUMBER = '254700000000'; // Format: country code + number
   ```

## Using the Admin Panel

### Accessing Admin Panel

1. Open `admin.html` in your web browser
2. Or click "Admin" link in the header of the main site

### Adding Products

1. Click "Add Product" in the sidebar
2. Fill in the product details:
   - Product Name
   - Category (Laptops, Desktops, Security Systems)
   - Price in KES
   - Stock Status
   - Product Image (click to upload)
   - Description/Specifications
3. Click "Add Product"

### Editing Products

1. Go to "Products" section
2. Click "Edit" on the product you want to modify
3. Update the details
4. Click "Save Changes"

### Deleting Products

1. Go to "Products" section
2. Click "Delete" on the product
3. Confirm the deletion

## Product Categories

- **Laptops:** HP EliteBook, HP ProBook, Dell Latitude, etc.
- **Desktops:** Dell OptiPlex, Dell Vostro, Tower PCs, SFF PCs
- **Security Systems:** Hikvision Bullet Cameras, Dome Cameras, PTZ Cameras

## Technical Requirements

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Internet connection (for Cloudinary image uploads)
- LocalStorage support

## Deployment

### Option 1: GitHub Pages (Free)

1. Create a GitHub repository
2. Upload all files
3. Go to Settings → Pages
4. Select main branch as source
5. Your site will be live at `https://yourusername.github.io/repo-name`

### Option 2: Netlify (Free)

1. Create account at [netlify.com](https://netlify.com)
2. Drag and drop the project folder
3. Your site will be live immediately

### Option 3: Vercel (Free)

1. Create account at [vercel.com](https://vercel.com)
2. Import your GitHub repository
3. Deploy automatically

## Customization

### Colors

Edit `css/styles.css` and modify the CSS variables:
```css
:root {
    --primary-color: #0f3b8c;    /* Main brand color */
    --secondary-color: #25D366;  /* WhatsApp green */
}
```

### Company Information

Edit the following in `index.html`:
- Company name in header and footer
- Contact information in the Contact section
- About section content

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

This project is open source and free to use.

## Support

For questions or support, please contact Jamrin Enterprise Ltd.

---

Built with ❤️ for Jamrin Enterprise Ltd
