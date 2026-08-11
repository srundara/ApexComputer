const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();

// EJS
app.set('view engine', 'ejs');
app.set('views', __dirname);

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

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

module.exports = app;