const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.post('/api/analyze-result', async (req, res) => {
    try {
        const { result, exam, user, domainStats } = req.body;
        
        // Tạo prompt chi tiết
        const prompt = createAnalysisPrompt(result, exam, user, domainStats);
        
        // Gọi Gemini API
        const aiResponse = await callGeminiAPI(prompt);
        
        if (aiResponse) {
            res.json({
                success: true,
                analysis: parseAIResponse(aiResponse, domainStats),
                rawResponse: aiResponse
            });
        } else {
            throw new Error('Không thể kết nối với AI');
        }
    } catch (error) {
        console.error('Analysis Error:', error);
        res.status(500).json({
            success: false,
            error: error.message,
            fallback: generateFallbackAnalysis(req.body.result, req.body.exam, req.body.domainStats)
        });
    }
});

// Hàm tạo prompt
function createAnalysisPrompt(result, exam, user, domainStats) {
    const weakDomains = Object.entries(domainStats)
        .filter(([_, stats]) => (stats.correct / stats.total) < 0.6)
        .map(([domain]) => domain);
    
    const strongDomains = Object.entries(domainStats)
        .filter(([_, stats]) => (stats.correct / stats.total) >= 0.8)
        .map(([domain]) => domain);

    return `
BẠN LÀ CHUYÊN GIA GIÁO DỤC AI - HÃY PHÂN TÍCH KẾT QUẢ THI VÀ ĐƯA RA LỘ TRÌNH HỌC TẬP CÁ NHÂN HÓA

THÔNG TIN HỌC SINH:
- Tên: ${user.fullName}
- Bài thi: ${exam.name}
- Môn: ${exam.subject}
- Điểm số: ${result.score.toFixed(2)}/10
- Số câu đúng: ${Math.round((result.score / 10) * exam.questions.length)}/${exam.questions.length}

PHÂN TÍCH CHI TIẾT THEO LĨNH VỰC:
${Object.entries(domainStats).map(([domain, stats]) => 
    `- ${domain}: ${stats.correct}/${stats.total} câu (${Math.round((stats.correct/stats.total)*100)}%)`
).join('\n')}

LĨNH VỰC YẾU: ${weakDomains.join(', ') || 'Không có'}
LĨNH VỰC MẠNH: ${strongDomains.join(', ') || 'Không có'}

YÊU CẦU PHÂN TÍCH THEO 4 PHẦN:

1. ĐÁNH GIÁ TỔNG QUAN (khoảng 150 từ):
   - Phân tích tổng thể kết quả
   - Nhận xét điểm mạnh, điểm yếu
   - So sánh với chuẩn kiến thức

2. PHÂN TÍCH CHUYÊN SÂU (khoảng 200 từ):
   - Đánh giá từng lĩnh vực kiến thức
   - Phân tích nguyên nhân sai sót
   - Đánh giá mức độ hiểu bài

3. LỘ TRÌNH HỌC TẬP (khoảng 150 từ):
   - Kế hoạch học tập cụ thể
   - Thời gian biểu đề xuất
   - Tài liệu nên sử dụng

4. LỜI KHUYÊN THỰC TẾ (khoảng 100 từ):
   - Phương pháp học hiệu quả
   - Mẹo làm bài thi
   - Động lực học tập

HÃY TẠO PHÂN TÍCH CHÂN THỰC, CỤ THỂ VÀ ĐỊNH HƯỚNG HÀNH ĐỘNG. SỬ DỤNG TÊN "${user.fullName}" ĐỂ TẠO CẢM GIÁC CÁ NHÂN HÓA.
`;
}

// Hàm gọi Gemini API
async function callGeminiAPI(prompt) {
    const API_KEY = process.env.GEMINI_API_KEY;
    
    if (!API_KEY) {
        throw new Error('API Key chưa được cấu hình');
    }

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: prompt
                }]
            }],
            generationConfig: {
                temperature: 0.7,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 2048,
            }
        })
    });

    if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
}

// Hàm parse response
function parseAIResponse(aiResponse, domainStats) {
    const sections = aiResponse.split(/\d\.\s+/).filter(section => section.trim());
    
    let overall = 'Không thể phân tích phản hồi AI.';
    let detailed = 'Vui lòng thử lại sau.';
    let roadmap = 'Dựa trên kết quả, hãy tập trung vào các lĩnh vực còn yếu.';
    let advice = 'Ôn tập đều đặn và làm bài tập thường xuyên.';

    if (sections.length >= 4) {
        overall = sections[1] || overall;
        detailed = sections[2] || detailed;
        roadmap = sections[3] || roadmap;
        advice = sections[4] || advice;
    } else if (sections.length > 0) {
        overall = aiResponse;
    }

    const domains = Object.keys(domainStats).map(domain => ({
        name: domain,
        accuracy: Math.round((domainStats[domain].correct / domainStats[domain].total) * 100)
    })).sort((a, b) => a.accuracy - b.accuracy);

    return {
        overall: overall.trim(),
        detailed: detailed.trim(),
        roadmap: roadmap.trim(),
        advice: advice.trim(),
        domains,
        isRealAI: true
    };
}

// Fallback analysis
function generateFallbackAnalysis(result, exam, domainStats) {
    const domains = Object.keys(domainStats).map(domain => ({
        name: domain,
        accuracy: Math.round((domainStats[domain].correct / domainStats[domain].total) * 100)
    })).sort((a, b) => a.accuracy - b.accuracy);
    
    const weakDomains = domains.filter(d => d.accuracy < 60);
    const strongDomains = domains.filter(d => d.accuracy >= 80);
    
    let overall = `Kết quả bài thi của bạn đạt ${result.score.toFixed(2)}/10 điểm. `;
    
    if (result.score >= 8) {
        overall += "Bạn có nền tảng kiến thức xuất sắc! Khả năng tiếp thu và vận dụng kiến thức ở mức độ rất cao. Tiếp tục phát huy và thử thách bản thân với những bài tập nâng cao.";
    } else if (result.score >= 6) {
        overall += "Bạn có kiến thức cơ bản khá vững. Cần rèn luyện thêm để nâng cao khả năng vận dụng và xử lý các dạng bài phức tạp hơn.";
    } else if (result.score >= 4) {
        overall += "Kiến thức cơ bản còn một số lỗ hổng. Cần hệ thống lại kiến thức và ôn tập kỹ hơn các phần trọng tâm, đặc biệt chú ý đến các khái niệm cơ bản.";
    } else {
        overall += "Cần tập trung ôn luyện lại toàn bộ kiến thức cơ bản. Nên bắt đầu từ những phần đơn giản nhất, xây dựng nền tảng vững chắc trước khi chuyển sang các dạng bài phức tạp.";
    }
    
    let roadmap = '';
    if (weakDomains.length > 0) {
        roadmap += `Trọng tâm cải thiện: ${weakDomains.map(d => d.name).join(', ')}. `;
        roadmap += `Dành 60-70% thời gian ôn tập cho các lĩnh vực này. Bắt đầu với lý thuyết cơ bản, sau đó làm bài tập từ dễ đến khó. `;
    }
    
    if (strongDomains.length > 0) {
        roadmap += `Duy trì điểm mạnh: ${strongDomains.map(d => d.name).join(', ')}. `;
        roadmap += `Chỉ cần dành 10-15% thời gian để ôn tập và củng cố. `;
    }
    
    roadmap += `Lộ trình đề xuất: 3-4 buổi/tuần, mỗi buổi 90-120 phút. Tuần đầu ôn tập lý thuyết, tuần thứ 2-3 làm bài tập, tuần thứ 4 tổng ôn và làm đề.`;

    let advice = "Học có kế hoạch: Đặt mục tiêu rõ ràng cho từng buổi học. Ghi chú lại những lỗi sai và xem lại thường xuyên. Không học dồn, học đều đặn mỗi ngày. Thực hành nhiều dạng bài tập khác nhau.";

    return {
        overall,
        detailed: `Phân tích chi tiết: Bạn cần tập trung vào ${weakDomains.map(d => d.name).join(', ')}. Các lĩnh vực này cần được ôn tập kỹ lưỡng.`,
        roadmap,
        advice,
        domains,
        isRealAI: false
    };
}

app.listen(PORT, () => {
    console.log(`🚀 AI Proxy Server running on port ${PORT}`);
    console.log(`🔗 Endpoint: http://localhost:${PORT}/api/analyze-result`);
});