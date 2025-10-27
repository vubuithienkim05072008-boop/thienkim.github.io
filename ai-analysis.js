// Cấu hình API
const AI_API_URL = 'http://localhost:3001/api/analyze-result';

// Hàm gọi AI thực tế qua proxy server
async function generateRealAIAnalysis(result, exam) {
    const currentUser = StorageManager.getItem('currentUser');
    const domainStats = calculateDomainStats(result, exam);
    
    try {
        console.log('🔄 Đang gọi AI phân tích...');
        
        const response = await fetch(AI_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                result,
                exam,
                user: currentUser,
                domainStats
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.success) {
            console.log('✅ AI phân tích thành công');
            return data.analysis;
        } else {
            console.log('⚠️ AI không hoạt động, sử dụng phân tích cơ bản');
            return data.fallback || generateFallbackAnalysis(result, exam, domainStats);
        }
    } catch (error) {
        console.error('❌ Lỗi kết nối AI:', error);
        return generateFallbackAnalysis(result, exam, domainStats);
    }
}

// Hàm tính toán thống kê domain
function calculateDomainStats(result, exam) {
    const domainStats = {};
    exam.questions.forEach((question, index) => {
        const domain = question.domain;
        if (!domainStats[domain]) {
            domainStats[domain] = { total: 0, correct: 0 };
        }
        
        domainStats[domain].total++;
        if (result.answers[index] === question.correctAnswer) {
            domainStats[domain].correct++;
        }
    });
    return domainStats;
}

// Phân tích dự phòng nếu AI không hoạt động
function generateFallbackAnalysis(result, exam, domainStats) {
    const domains = Object.keys(domainStats).map(domain => ({
        name: domain,
        accuracy: Math.round((domainStats[domain].correct / domainStats[domain].total) * 100)
    })).sort((a, b) => a.accuracy - b.accuracy);
    
    const weakDomains = domains.filter(d => d.accuracy < 60);
    const strongDomains = domains.filter(d => d.accuracy >= 80);
    
    let overall = `Kết quả bài thi của bạn đạt ${result.score.toFixed(2)}/10 điểm. `;
    
    if (result.score >= 8) {
        overall += "Bạn có nền tảng kiến thức xuất sắc! Khả năng tiếp thu và vận dụng kiến thức ở mức độ rất cao.";
    } else if (result.score >= 6) {
        overall += "Bạn có kiến thức cơ bản khá vững. Cần rèn luyện thêm để nâng cao khả năng vận dụng.";
    } else if (result.score >= 4) {
        overall += "Kiến thức cơ bản còn một số lỗ hổng. Cần hệ thống lại và ôn tập kỹ hơn các phần trọng tâm.";
    } else {
        overall += "Cần tập trung ôn luyện lại toàn bộ kiến thức cơ bản. Nên bắt đầu từ những phần đơn giản nhất.";
    }
    
    let detailed = "Phân tích chi tiết:\n";
    domains.forEach(domain => {
        detailed += `- ${domain.name}: ${domain.accuracy}% (${domain.accuracy >= 80 ? 'Tốt' : domain.accuracy >= 60 ? 'Khá' : 'Cần cải thiện'})\n`;
    });
    
    let roadmap = '';
    if (weakDomains.length > 0) {
        roadmap += `Trọng tâm cải thiện: ${weakDomains.map(d => d.name).join(', ')}. `;
        roadmap += `Dành 60-70% thời gian ôn tập cho các lĩnh vực này. `;
    }
    
    if (strongDomains.length > 0) {
        roadmap += `Duy trì điểm mạnh: ${strongDomains.map(d => d.name).join(', ')}. `;
        roadmap += `Chỉ cần dành 10-15% thời gian để ôn tập. `;
    }
    
    roadmap += `Lộ trình đề xuất: 3-4 buổi/tuần, mỗi buổi 90-120 phút.`;

    let advice = "Học có kế hoạch: Đặt mục tiêu rõ ràng. Ghi chú lại những lỗi sai. Không học dồn, học đều đặn mỗi ngày.";

    return {
        overall,
        detailed,
        roadmap,
        advice,
        domains,
        isRealAI: false
    };
}

// Hiển thị phân tích AI
async function displayAIAnalysis(result, exam) {
    const analysisElement = document.getElementById('aiAnalysis');
    
    // Hiển thị loading với animation
    analysisElement.innerHTML = `
        <div class="loading-analysis">
            <div class="ai-thinking">
                <div class="ai-pulse"></div>
                <div class="ai-text">AI đang phân tích kết quả của bạn...</div>
            </div>
            <div class="loading-steps">
                <div class="step active">📊 Đang thu thập dữ liệu...</div>
                <div class="step">🧠 Đang phân tích điểm mạnh/yếu...</div>
                <div class="step">📝 Đang tạo lộ trình học tập...</div>
                <div class="step">💡 Đang đề xuất phương pháp...</div>
            </div>
        </div>
    `;
    
    // Simulate step progression
    simulateLoadingSteps();
    
    try {
        const analysis = await generateRealAIAnalysis(result, exam);
        displayAIAnalysisContent(analysis);
    } catch (error) {
        console.error('AI Analysis Error:', error);
        showAIConnectionError(error);
        
        // Fallback after delay
        setTimeout(() => {
            const fallbackAnalysis = generateFallbackAnalysis(result, exam, calculateDomainStats(result, exam));
            displayAIAnalysisContent(fallbackAnalysis);
        }, 2000);
    }
}

// Mô phỏng tiến trình loading
function simulateLoadingSteps() {
    const steps = document.querySelectorAll('.loading-steps .step');
    let currentStep = 0;
    
    const interval = setInterval(() => {
        if (currentStep > 0) {
            steps[currentStep - 1].classList.remove('active');
            steps[currentStep - 1].classList.add('completed');
        }
        
        if (currentStep < steps.length) {
            steps[currentStep].classList.add('active');
            currentStep++;
        } else {
            clearInterval(interval);
        }
    }, 800);
}

// Hiển thị lỗi kết nối AI
function showAIConnectionError(error) {
    const analysisElement = document.getElementById('aiAnalysis');
    analysisElement.innerHTML = `
        <div class="ai-error">
            <div class="error-icon">⚠️</div>
            <h4>Không thể kết nối với AI</h4>
            <p>Lỗi: ${error.message}</p>
            <div class="error-actions">
                <button class="btn-secondary" onclick="retryAIAnalysis()">Thử lại</button>
                <button class="btn-primary" onclick="useBasicAnalysis()">Sử dụng phân tích cơ bản</button>
            </div>
            <div class="error-help">
                <p><strong>Khắc phục sự cố:</strong></p>
                <ul>
                    <li>Kiểm tra kết nối internet</li>
                    <li>Đảm bảo server AI đang chạy</li>
                    <li>Thử lại sau vài phút</li>
                </ul>
            </div>
        </div>
    `;
}

// Hiển thị nội dung phân tích
function displayAIAnalysisContent(analysis) {
    const analysisElement = document.getElementById('aiAnalysis');
    
    analysisElement.innerHTML = `
        <div class="ai-analysis-result">
            <div class="analysis-header">
                <h3>📊 Phân tích kết quả học tập</h3>
                <div class="ai-status ${analysis.isRealAI ? 'ai-active' : 'ai-fallback'}">
                    ${analysis.isRealAI ? '🟢 Phân tích bởi AI' : '🟡 Phân tích cơ bản'}
                </div>
            </div>
            
            <div class="analysis-sections">
                <div class="analysis-section">
                    <h4>🎯 Đánh giá tổng quan</h4>
                    <div class="section-content">
                        <p>${analysis.overall}</p>
                    </div>
                </div>
                
                <div class="analysis-section">
                    <h4>🔍 Phân tích chi tiết</h4>
                    <div class="section-content">
                        <p>${analysis.detailed}</p>
                        
                        <div class="domain-analysis">
                            <h5>📈 Thống kê theo lĩnh vực</h5>
                            <div class="domain-grid">
                                ${analysis.domains.map(domain => `
                                    <div class="domain-card ${domain.accuracy >= 80 ? 'strong' : domain.accuracy >= 60 ? 'medium' : 'weak'}">
                                        <div class="domain-name">${domain.name}</div>
                                        <div class="domain-progress">
                                            <div class="progress-bar">
                                                <div class="progress-fill" style="width: ${domain.accuracy}%"></div>
                                            </div>
                                            <span class="domain-score">${domain.accuracy}%</span>
                                        </div>
                                        <div class="domain-status">
                                            ${domain.accuracy >= 80 ? '🟢 Tốt' : domain.accuracy >= 60 ? '🟡 Khá' : '🔴 Cần cải thiện'}
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="analysis-section">
                    <h4>🗓️ Lộ trình học tập</h4>
                    <div class="section-content">
                        <p>${analysis.roadmap}</p>
                    </div>
                </div>
                
                <div class="analysis-section">
                    <h4>💡 Lời khuyên học tập</h4>
                    <div class="section-content">
                        <p>${analysis.advice}</p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Hàm thử lại phân tích AI
function retryAIAnalysis() {
    if (window.currentResult && window.currentExam) {
        displayAIAnalysis(window.currentResult, window.currentExam);
    }
}

// Hàm sử dụng phân tích cơ bản
function useBasicAnalysis() {
    if (window.currentResult && window.currentExam) {
        const fallbackAnalysis = generateFallbackAnalysis(
            window.currentResult, 
            window.currentExam, 
            calculateDomainStats(window.currentResult, window.currentExam)
        );
        displayAIAnalysisContent(fallbackAnalysis);
    }
}

// HIỂN THỊ KẾT QUẢ CHÍNH - HÀM QUAN TRỌNG NHẤT
async function displayResult() {
    try {
        console.log("Bắt đầu hiển thị kết quả...");
        
        const urlParams = new URLSearchParams(window.location.search);
        const examId = parseInt(urlParams.get('examId'));
        const resultId = parseInt(urlParams.get('resultId'));
        
        console.log("examId:", examId, "resultId:", resultId);
        
        let result, exam;
        const userResults = StorageManager.getItem('userResults') || [];
        const exams = StorageManager.getItem('exams') || [];
        const currentUser = StorageManager.getItem('currentUser');
        
        if (resultId) {
            // TRƯỜNG HỢP 1: Xem kết quả từ lịch sử
            console.log("Đang tìm kết quả từ lịch sử với ID:", resultId);
            result = userResults.find(r => r.id === resultId);
            
            if (!result) {
                alert('Không tìm thấy kết quả trong lịch sử');
                window.location.href = 'history.html';
                return;
            }
            
            exam = exams.find(e => e.id === result.examId);
            
            if (!exam) {
                alert('Không tìm thấy đề thi tương ứng');
                window.location.href = 'history.html';
                return;
            }
            
            console.log("Đã tìm thấy kết quả từ lịch sử:", result);
            
        } else if (examId) {
            // TRƯỜNG HỢP 2: Xem kết quả vừa làm xong
            console.log("Đang tìm kết quả mới nhất cho đề thi:", examId);
            
            // Tìm tất cả kết quả của user cho đề thi này, sắp xếp theo thời gian mới nhất
            const userExamResults = userResults.filter(r => 
                r.userId === currentUser.id && r.examId === examId
            ).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            
            result = userExamResults[0];
            exam = exams.find(e => e.id === examId);
            
            if (!result || !exam) {
                alert('Không tìm thấy kết quả bài làm');
                window.location.href = 'exam-list.html';
                return;
            }
            
            console.log("Đã tìm thấy kết quả mới nhất:", result);
        } else {
            alert('Không tìm thấy thông tin kết quả');
            window.location.href = 'exam-list.html';
            return;
        }
        
        // Lưu vào global để sử dụng cho AI retry
        window.currentResult = result;
        window.currentExam = exam;
        
        // HIỂN THỊ ĐIỂM SỐ
        const scoreValueElement = document.getElementById('scoreValue');
        const scoreCommentElement = document.getElementById('scoreComment');
        
        if (scoreValueElement) {
            scoreValueElement.textContent = result.score.toFixed(2);
        }
        
        if (scoreCommentElement) {
            let comment = '';
            let color = '';
            
            if (result.score >= 8) {
                comment = 'Xuất sắc!';
                color = '#10b981';
            } else if (result.score >= 6) {
                comment = 'Khá tốt!';
                color = '#2563eb';
            } else if (result.score >= 4) {
                comment = 'Cần cải thiện';
                color = '#f59e0b';
            } else {
                comment = 'Cần nỗ lực nhiều hơn';
                color = '#dc2626';
            }
            
            scoreCommentElement.textContent = comment;
            scoreCommentElement.style.color = color;
        }
        
        // CẬP NHẬT NÚT QUAY LẠI
        const backBtn = document.getElementById('backBtn');
        if (backBtn) {
            if (resultId) {
                backBtn.innerHTML = '← Quay lại lịch sử';
                backBtn.onclick = () => window.location.href = 'history.html';
            } else {
                backBtn.innerHTML = '← Quay lại danh sách đề thi';
                backBtn.onclick = () => window.location.href = 'exam-list.html';
            }
        }
        
        // HIỂN THỊ PHÂN TÍCH AI
        console.log("Bắt đầu hiển thị phân tích AI...");
        await displayAIAnalysis(result, exam);
        
        // HIỂN THỊ CHI TIẾT TỪNG CÂU
        console.log("Bắt đầu hiển thị chi tiết câu hỏi...");
        displayQuestionDetails(result, exam);
        
        console.log("Hoàn tất hiển thị kết quả!");
        
    } catch (error) {
        console.error('Lỗi trong displayResult:', error);
        alert('Có lỗi xảy ra khi tải kết quả: ' + error.message);
    }
}

// Hiển thị chi tiết từng câu - PHIÊN BẢN ĐẦY ĐỦ
function displayQuestionDetails(result, exam) {
    const container = document.getElementById('questionResults');
    
    if (!container) {
        console.error('Không tìm thấy container cho kết quả câu hỏi');
        return;
    }
    
    console.log("Bắt đầu render chi tiết", exam.questions.length, "câu hỏi");
    
    container.innerHTML = exam.questions.map((question, index) => {
        const userAnswer = result.answers[index];
        const isCorrect = userAnswer === question.correctAnswer;
        const hasUserAnswer = userAnswer !== null && userAnswer !== '';
        
        // Xây dựng HTML cho câu hỏi có hình ảnh
        let questionHTML = `
            <div class="question-result ${isCorrect ? 'correct' : 'incorrect'}">
                <div class="question-summary">
                    <div class="question-header">
                        <div class="question-text">
                            <strong>Câu ${index + 1}:</strong> ${question.question}
                        </div>
                    </div>
                    <div class="question-point ${isCorrect ? 'point-correct' : 'point-incorrect'}">
                        ${isCorrect ? '✓ ĐÚNG' : '✗ SAI'}
                    </div>
                </div>
        `;
        
        // Thêm hình ảnh nếu có
        if (question.image && question.image.trim() !== '') {
            questionHTML += `
                <div class="question-image">
                    <img src="${question.image}" alt="Hình minh họa câu hỏi" 
                         onerror="this.style.display='none'">
                </div>
            `;
        }
        
        // Tiếp tục phần còn lại
        questionHTML += `
                <div class="question-meta">
                    <span><strong>Lĩnh vực:</strong> ${question.domain}</span>
                    <span><strong>Mức độ:</strong> ${question.level}</span>
                    <span><strong>Loại:</strong> ${getQuestionTypeDisplayName(question.type)}</span>
                </div>
                
                ${renderQuestionOptions(question, userAnswer, isCorrect)}
                ${renderAnswerComparison(question, userAnswer, isCorrect)}
                
                <div class="explanation-section">
                    <button class="explanation-toggle" onclick="toggleExplanation(${index})">
                        📖 Xem giải thích chi tiết
                    </button>
                    
                    <div class="explanation-content" id="explanation-${index}">
                        <div class="explanation-header">
                            <h5>Giải thích đáp án</h5>
                        </div>
                        <div class="explanation-body">
                            <p><strong>Đáp án đúng:</strong> ${question.correctAnswer}</p>
                            <p><strong>Giải thích:</strong> ${question.explanation}</p>
                            ${question.domain ? `<p><strong>Kiến thức liên quan:</strong> ${question.domain}</p>` : ''}
                            ${question.level ? `<p><strong>Mức độ:</strong> ${question.level}</p>` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        return questionHTML;
    }).join('');
    
    console.log("Đã hoàn thành render chi tiết câu hỏi");
    renderMathInContainer(container);
}
// Hàm kích hoạt MathJax cho một container cụ thể
function renderMathInContainer(container) {
    if (window.MathJax) {
        console.log('🔢 Đang kích hoạt MathJax cho công thức toán học...');
        MathJax.typesetPromise([container]).then(() => {
            console.log('✅ MathJax đã render xong công thức toán học');
        }).catch(err => {
            console.error('❌ Lỗi MathJax:', err);
        });
    } else {
        console.warn('⚠️ MathJax chưa được tải');
        // Thử tải lại MathJax nếu chưa có
        loadMathJax();
    }
}

// Hàm tải MathJax nếu chưa được tải
function loadMathJax() {
    if (!window.MathJax) {
        console.log('🔄 Đang tải MathJax...');
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-svg.js';
        script.async = true;
        script.id = 'MathJax-script';
        document.head.appendChild(script);
        
        script.onload = () => {
            console.log('✅ MathJax đã tải xong');
            // Cấu hình lại MathJax
            window.MathJax = {
                tex: {
                    inlineMath: [['$', '$'], ['\\(', '\\)']],
                    displayMath: [['$$', '$$'], ['\\[', '\\]']]
                },
                svg: {
                    fontCache: 'global'
                },
                startup: {
                    typeset: false
                }
            };
        };
    }
}

// Hiển thị các lựa chọn cho câu hỏi
function renderQuestionOptions(question, userAnswer, isCorrect) {
    if (question.type === 'fill-in') {
        return ''; // Câu hỏi điền đáp án không có options
    }
    
    let optionsHTML = '';
    
    if (question.type === 'multiple-choice') {
        optionsHTML = `
            <div class="question-options">
                <h5>Các lựa chọn:</h5>
                ${question.options.map((option, optIndex) => {
                    const isUserChoice = option === userAnswer;
                    const isCorrectOption = option === question.correctAnswer;
                    
                    let optionClass = 'option-item';
                    let markerClass = 'option-marker option-default';
                    let statusText = '';
                    
                    if (isCorrectOption && isUserChoice) {
                        optionClass += ' user-correct';
                        markerClass = 'option-marker option-correct';
                        statusText = '<span class="option-status status-correct">Đúng</span>';
                    } else if (isCorrectOption) {
                        optionClass += ' correct';
                        markerClass = 'option-marker option-correct';
                        statusText = '<span class="option-status status-correct">Đáp án đúng</span>';
                    } else if (isUserChoice) {
                        optionClass += ' incorrect-user-choice';
                        markerClass = 'option-marker option-user-incorrect';
                        statusText = '<span class="option-status status-incorrect">Bạn chọn</span>';
                    }
                    
                    return `
                        <div class="${optionClass}">
                            <div class="${markerClass}">
                                ${String.fromCharCode(65 + optIndex)}
                            </div>
                            <div class="option-text">${option}</div>
                            ${statusText}
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    } else if (question.type === 'true-false') {
        optionsHTML = `
            <div class="true-false-options">
                ${question.options.map(option => {
                    const isUserChoice = option === userAnswer;
                    const isCorrectOption = option === question.correctAnswer;
                    
                    let optionClass = 'true-false-option';
                    
                    if (isCorrectOption) {
                        optionClass += ' correct';
                    } else if (isUserChoice && !isCorrectOption) {
                        optionClass += ' incorrect';
                    }
                    
                    if (isUserChoice) {
                        optionClass += ' selected';
                    }
                    
                    return `
                        <div class="${optionClass}">
                            ${option}
                            ${isUserChoice ? ' (Bạn chọn)' : ''}
                            ${isCorrectOption ? ' (Đúng)' : ''}
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }
    
    return optionsHTML;
}

// Hiển thị so sánh đáp án
function renderAnswerComparison(question, userAnswer, isCorrect) {
    if (question.type === 'fill-in') {
        return `
            <div class="fill-in-comparison">
                <div class="fill-in-box user ${isCorrect ? 'correct' : 'incorrect'}">
                    <h5>Đáp án của bạn</h5>
                    <div class="fill-in-answer">${userAnswer || 'Không trả lời'}</div>
                </div>
                <div class="fill-in-box correct">
                    <h5>Đáp án đúng</h5>
                    <div class="fill-in-answer">${question.correctAnswer}</div>
                </div>
            </div>
        `;
    }
    
    // Đối với trắc nghiệm và đúng/sai, hiển thị so sánh trực tiếp
    return `
        <div class="answer-comparison">
            <div class="answer-box user-answer ${isCorrect ? 'correct' : 'incorrect'}">
                <h4>Đáp án của bạn</h4>
                <p>${userAnswer || 'Không trả lời'}</p>
                ${!isCorrect ? '<div class="answer-status incorrect">Sai</div>' : '<div class="answer-status correct">Đúng</div>'}
            </div>
            <div class="answer-box correct-answer">
                <h4>Đáp án đúng</h4>
                <p>${question.correctAnswer}</p>
                <div class="answer-status correct">Chính xác</div>
            </div>
        </div>
    `;
}

// Lấy tên hiển thị cho loại câu hỏi
function getQuestionTypeDisplayName(type) {
    const typeNames = {
        'multiple-choice': 'Trắc nghiệm',
        'true-false': 'Đúng/Sai',
        'fill-in': 'Điền đáp án'
    };
    return typeNames[type] || type;
}

// Hiển thị/ẩn giải thích
function toggleExplanation(index) {
    const explanation = document.getElementById(`explanation-${index}`);
    const isVisible = explanation.style.display === 'block';
    
    explanation.style.display = isVisible ? 'none' : 'block';
    
    // Cập nhật text nút
    const button = explanation.previousElementSibling;
    button.textContent = isVisible ? '📖 Xem giải thích chi tiết' : '📖 Ẩn giải thích';
     // Nếu đang hiển thị explanation, kích hoạt MathJax
    if (!isVisible && window.MathJax) {
        setTimeout(() => {
            MathJax.typesetPromise([explanation]).catch(err => {
                console.log('MathJax render error in explanation:', err);
            });
        }, 100);
}
}
// Đảm bảo tất cả hàm được định nghĩa toàn cục
window.displayResult = displayResult;
window.displayAIAnalysis = displayAIAnalysis;
window.displayQuestionDetails = displayQuestionDetails;
window.renderQuestionOptions = renderQuestionOptions;
window.renderAnswerComparison = renderAnswerComparison;
window.getQuestionTypeDisplayName = getQuestionTypeDisplayName;
window.toggleExplanation = toggleExplanation;
window.retryAIAnalysis = retryAIAnalysis;
window.useBasicAnalysis = useBasicAnalysis;
window.calculateDomainStats = calculateDomainStats;
window.generateFallbackAnalysis = generateFallbackAnalysis;