const express = require('express');
const path = require('path');
const app = express();
const PORT = 5500;

// Serve static files from root directory
app.use(express.static(path.join(__dirname, '..')));

// Routes for all HTML files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '../login.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, '../register.html'));
});

app.get('/exam-list', (req, res) => {
    res.sendFile(path.join(__dirname, '../exam-list.html'));
});

app.get('/exam-room', (req, res) => {
    res.sendFile(path.join(__dirname, '../exam-room.html'));
});

app.get('/result', (req, res) => {
    res.sendFile(path.join(__dirname, '../result.html'));
});

app.get('/history', (req, res) => {
    res.sendFile(path.join(__dirname, '../history.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, '../admin.html'));
});

app.listen(PORT, () => {
    console.log(`🎯 Frontend Server running on http://localhost:${PORT}`);
    console.log(`📁 Serving from: ${path.join(__dirname, '..')}`);
});