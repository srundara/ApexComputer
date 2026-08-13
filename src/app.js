const express = require('express');
const path = require('path');
require('dotenv').config();
const session = require('express-session');

const app = express();

// EJS
app.set('view engine', 'ejs');
app.set('views', __dirname);

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session (simple session for admin auth)
app.use(session({
    secret: process.env.SESSION_SECRET || 'devsecret',
    resave: false,
    saveUninitialized: false,
}));

// expose session info to views
app.use((req, res, next) => {
    res.locals.isAdmin = !!(req.session && req.session.isAdmin);
    res.locals.req = req;
    next();
});

// Static files
app.use(express.static(path.join(__dirname, '../public')));

// Home page
app.get('/', (req, res) => {
    res.render('home');
});

// Test routes
app.get('/products', (req, res) => {
    res.send('Products page');
});

app.get('/laptops', (req, res) => {
    res.send('Laptops page');
});

app.get('/desktops', (req, res) => {
    res.send('Desktops page');
});

app.get('/accessories', (req, res) => {
    res.send('Accessories page');
});

app.get('/secondhand', (req, res) => {
    res.send('Secondhand page');
});

// --- Admin routes ---
function requireAdmin(req, res, next) {
    if (req.session && req.session.isAdmin) return next();
    return res.redirect('/admin/login');
}

app.get('/admin/login', (req, res) => {
    res.render('admin/login');
});

app.post('/admin/login', (req, res) => {
    const password = req.body.password || '';
    const adminPass = process.env.ADMIN_PASSWORD || 'admin123';
    if (password === adminPass) {
        req.session.isAdmin = true;
        return res.redirect('/admin');
    }
    return res.render('admin/login', { error: 'Invalid password' });
});

app.get('/admin/logout', (req, res) => {
    req.session.destroy(() => res.redirect('/'));
});

app.get('/admin', requireAdmin, (req, res) => {
    // basic dashboard - extend later
    res.render('admin/dashboard');
});

// --- Admin product management (simple JSON file store) ---
const fs = require('fs');
const productsFile = path.join(__dirname, '..', 'data', 'products.json');

function readProducts() {
    try {
        const raw = fs.readFileSync(productsFile, 'utf8');
        return JSON.parse(raw || '[]');
    } catch (e) {
        return [];
    }
}

function writeProducts(items) {
    fs.writeFileSync(productsFile, JSON.stringify(items, null, 2), 'utf8');
}

app.get('/admin/products', requireAdmin, (req, res) => {
    const products = readProducts();
    res.render('admin/products', { products });
});

app.get('/admin/products/new', requireAdmin, (req, res) => {
    res.render('admin/product_form', { product: {}, action: '/admin/products' });
});

app.post('/admin/products', requireAdmin, (req, res) => {
    const products = readProducts();
    const nextId = products.reduce((m, p) => Math.max(m, p.id || 0), 0) + 1;
    const newProduct = {
        id: nextId,
        title: req.body.title || 'Untitled',
        price: parseFloat(req.body.price) || 0,
        description: req.body.description || ''
    };
    products.push(newProduct);
    writeProducts(products);
    res.redirect('/admin/products');
});

app.get('/admin/products/:id/edit', requireAdmin, (req, res) => {
    const products = readProducts();
    const product = products.find(p => String(p.id) === String(req.params.id));
    if (!product) return res.redirect('/admin/products');
    res.render('admin/product_form', { product, action: '/admin/products/' + product.id + '/edit' });
});

app.post('/admin/products/:id/edit', requireAdmin, (req, res) => {
    const products = readProducts();
    const idx = products.findIndex(p => String(p.id) === String(req.params.id));
    if (idx === -1) return res.redirect('/admin/products');
    products[idx].title = req.body.title || products[idx].title;
    products[idx].price = parseFloat(req.body.price) || products[idx].price;
    products[idx].description = req.body.description || products[idx].description;
    writeProducts(products);
    res.redirect('/admin/products');
});

app.post('/admin/products/:id/delete', requireAdmin, (req, res) => {
    const products = readProducts();
    const filtered = products.filter(p => String(p.id) !== String(req.params.id));
    writeProducts(filtered);
    res.redirect('/admin/products');
});

module.exports = app;