require('dotenv').config();
const fetch = require('node-fetch');

const API_KEY = process.env.GEMINI_API_KEY;

console.log('🔑 API Key:', API_KEY ? 'Đã cấu hình' : 'CHƯA cấu hình');

if (API_KEY && API_KEY !== 'AIzaSyAKTxfogY-4V-V5kwPk0TDSD_pU7d6VVGs') {
    console.log('🧪 Testing API Key...');
    
    fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: "Xin chào, hãy trả lời ngắn gọn: 2+2=?"
                }]
            }]
        })
    })
    .then(response => {
        console.log('📡 Response status:', response.status);
        return response.json();
    })
    .then(data => {
        console.log('✅ API Response:', data);
    })
    .catch(error => {
        console.error('❌ API Error:', error.message);
    });
} else {
    console.log('❌ API Key chưa được cấu hình đúng!');
}