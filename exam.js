let currentExam = null;
let currentQuestionIndex = 0;
let userAnswers = [];
let timerInterval = null;
let timeLeft = 0;

// Khởi tạo bài thi
function initializeExam(examId) {
    const exams = StorageManager.getItem('exams');
    currentExam = exams.find(exam => exam.id === examId);
    
    if (!currentExam) {
        alert('Đề thi không tồn tại');
        window.location.href = 'exam-list.html';
        return;
    }
    
    // Khởi tạo mảng câu trả lời
    userAnswers = new Array(currentExam.questions.length).fill(null);
    
    // Thiết lập thời gian
    timeLeft = currentExam.duration * 60; // chuyển đổi sang giây
    
    // Hiển thị thông tin đề thi
    document.getElementById('examName').textContent = currentExam.name;
    document.getElementById('examSubject').textContent = `Môn: ${currentExam.subject}`;
    document.getElementById('examDuration').textContent = `Thời gian: ${currentExam.duration} phút`;
    
    // Bắt đầu đếm thời gian
    startTimer();
    
    // Hiển thị danh sách câu hỏi
    renderQuestionList();
    
    // Hiển thị câu hỏi đầu tiên
    showQuestion(0);
    
    // Xử lý sự kiện
    setupEventHandlers();
}

// Bắt đầu đếm thời gian
function startTimer() {
    updateTimerDisplay();
    
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        
        // Kiểm tra còn 5 phút
        if (timeLeft === 5 * 60) {
            showTimeWarning();
        }
        
        // Hết thời gian
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timeUp();
        }
    }, 1000);
}

// Cập nhật hiển thị thời gian
function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const timerElement = document.getElementById('timer');
    
    timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // Cảnh báo khi còn 5 phút
    if (timeLeft <= 5 * 60) {
        timerElement.classList.add('warning');
    }
}

// Cảnh báo thời gian
function showTimeWarning() {
    alert('Chỉ còn 5 phút nữa! Cố gắng lên!');
}

// Hết thời gian
function timeUp() {
    document.getElementById('timeoutModal').style.display = 'flex';
}

// Xử lý sự kiện
function setupEventHandlers() {
    // Nút thoát
    document.getElementById('exitBtn').addEventListener('click', function() {
        if (confirm('Bạn có chắc muốn thoát? Kết quả hiện tại sẽ không được lưu.')) {
            clearInterval(timerInterval);
            window.location.href = 'exam-list.html';
        }
    });
    
    // Nút câu trước
    document.getElementById('prevBtn').addEventListener('click', function() {
        if (currentQuestionIndex > 0) {
            showQuestion(currentQuestionIndex - 1);
        }
    });
    
    // Nút câu tiếp theo
    document.getElementById('nextBtn').addEventListener('click', function() {
        if (currentQuestionIndex < currentExam.questions.length - 1) {
            showQuestion(currentQuestionIndex + 1);
        }
    });
    
    // Nút nộp bài
    document.getElementById('submitBtn').addEventListener('click', function() {
        document.getElementById('submitModal').style.display = 'flex';
    });
    
    // Xác nhận nộp bài
    document.getElementById('confirmSubmit').addEventListener('click', submitExam);
    
    // Hủy nộp bài
    document.getElementById('cancelSubmit').addEventListener('click', function() {
        document.getElementById('submitModal').style.display = 'none';
    });
    
    // Xử lý hết thời gian
    document.getElementById('timeoutOk').addEventListener('click', submitExam);
}

// Hiển thị câu hỏi - FIXED MATHJAX
function showQuestion(index) {
    currentQuestionIndex = index;
    const question = currentExam.questions[index];
    
    // Cập nhật tiêu đề
    document.getElementById('questionTitle').textContent = `Câu hỏi ${index + 1}`;
    document.getElementById('questionDomain').textContent = question.domain;
    document.getElementById('questionLevel').textContent = question.level;
    
    // Hiển thị nội dung câu hỏi (có hình ảnh và công thức toán)
    let questionContentHTML = `<div class="question-text">${question.question}</div>`;
    
    if (question.image && question.image.trim() !== '') {
        questionContentHTML += `
            <div class="question-image">
                <img src="${question.image}" alt="Hình minh họa câu hỏi" 
                     onerror="this.style.display='none'">
            </div>
        `;
    }
    
    document.getElementById('questionContent').innerHTML = questionContentHTML;
    
    // Render MathJax cho câu hỏi - SỬA LỖI
    if (window.renderMathInElement) {
        renderMathInElement(document.getElementById('questionContent'));
    }
    
    // Hiển thị câu trả lời
    renderAnswerOptions(question, index);
    
    // Cập nhật nút điều hướng
    updateNavigationButtons();
    
    // Cập nhật danh sách câu hỏi
    updateQuestionList();
}
// Hàm render MathJax an toàn
function renderMathInElement(element) {
    if (!element) return;
    
    // Kiểm tra MathJax đã sẵn sàng chưa
    if (window.MathJax && window.MathJax.typesetPromise) {
        MathJax.typesetPromise([element]).catch(err => {
            console.log('MathJax render error:', err);
            // Fallback: thử lại sau 500ms
            setTimeout(() => {
                if (window.MathJax && window.MathJax.typeset) {
                    window.MathJax.typeset([element]);
                }
            }, 500);
        });
    } else {
        // Nếu MathJax chưa sẵn sàng, đợi và thử lại
        setTimeout(() => renderMathInElement(element), 100);
    }
}
// Hiển thị các lựa chọn câu trả lời
function renderAnswerOptions(question, questionIndex) {
    const answerSection = document.getElementById('answerSection');
    answerSection.innerHTML = '';
    
    if (question.type === 'multiple-choice') {
        question.options.forEach((option, index) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'answer-option';
            if (userAnswers[questionIndex] === option) {
                optionElement.classList.add('selected');
            }
            
            optionElement.innerHTML = `
                <input type="radio" name="answer" value="${option}" id="option${index}" 
                    ${userAnswers[questionIndex] === option ? 'checked' : ''}>
                <label for="option${index}">${option}</label>
            `;
            
            optionElement.addEventListener('click', () => {
                userAnswers[questionIndex] = option;
                renderAnswerOptions(question, questionIndex);
                updateQuestionList();
            });
            
            answerSection.appendChild(optionElement);
        });
    } else if (question.type === 'true-false') {
        question.options.forEach((option, index) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'answer-option';
            if (userAnswers[questionIndex] === option) {
                optionElement.classList.add('selected');
            }
            
            optionElement.innerHTML = `
                <input type="radio" name="answer" value="${option}" id="option${index}" 
                    ${userAnswers[questionIndex] === option ? 'checked' : ''}>
                <label for="option${index}">${option}</label>
            `;
            
            optionElement.addEventListener('click', () => {
                userAnswers[questionIndex] = option;
                renderAnswerOptions(question, questionIndex);
                updateQuestionList();
            });
            
            answerSection.appendChild(optionElement);
        });
    } else if (question.type === 'fill-in') {
        const inputElement = document.createElement('input');
        inputElement.type = 'text';
        inputElement.className = 'fill-in-answer';
        inputElement.placeholder = 'Nhập đáp án...';
        inputElement.value = userAnswers[questionIndex] || '';
        
        inputElement.addEventListener('input', (e) => {
            userAnswers[questionIndex] = e.target.value;
            updateQuestionList();
        });
        
        answerSection.appendChild(inputElement);
    }
}

// Cập nhật nút điều hướng
function updateNavigationButtons() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    
    prevBtn.disabled = currentQuestionIndex === 0;
    
    if (currentQuestionIndex === currentExam.questions.length - 1) {
        nextBtn.style.display = 'none';
        submitBtn.style.display = 'block';
    } else {
        nextBtn.style.display = 'block';
        submitBtn.style.display = 'none';
    }
}

// Hiển thị danh sách câu hỏi
function renderQuestionList() {
    const questionList = document.getElementById('questionList');
    questionList.innerHTML = '';
    
    currentExam.questions.forEach((_, index) => {
        const questionNumber = document.createElement('div');
        questionNumber.className = 'question-number';
        if (index === currentQuestionIndex) {
            questionNumber.classList.add('current');
        }
        if (userAnswers[index] !== null) {
            questionNumber.classList.add('answered');
        }
        
        questionNumber.textContent = index + 1;
        questionNumber.addEventListener('click', () => {
            showQuestion(index);
        });
        
        questionList.appendChild(questionNumber);
    });
}

// Cập nhật danh sách câu hỏi
function updateQuestionList() {
    const questionNumbers = document.querySelectorAll('.question-number');
    questionNumbers.forEach((number, index) => {
        number.classList.remove('current', 'answered');
        
        if (index === currentQuestionIndex) {
            number.classList.add('current');
        }
        
        if (userAnswers[index] !== null) {
            number.classList.add('answered');
        }
    });
}

// Nộp bài
function submitExam() {
    clearInterval(timerInterval);
    
    // Tính điểm
    const score = calculateScore();
    
    // Lưu kết quả
    saveResult(score);
    
    // Chuyển đến trang kết quả
    window.location.href = `result.html?examId=${currentExam.id}`;
}

// Tính điểm
function calculateScore() {
    let correctCount = 0;
    
    currentExam.questions.forEach((question, index) => {
        if (userAnswers[index] === question.correctAnswer) {
            correctCount++;
        }
    });
    
    return (correctCount / currentExam.questions.length) * 10;
}

// Lưu kết quả
function saveResult(score) {
    const userResults = StorageManager.getItem('userResults') || [];
    const currentUser = StorageManager.getItem('currentUser');
    
    const result = {
        id: Date.now(),
        userId: currentUser.id,
        examId: currentExam.id,
        examName: currentExam.name,
        score: score,
        answers: userAnswers,
        timestamp: new Date().toISOString()
    };
    
    userResults.push(result);
    StorageManager.setItem('userResults', userResults);
}

// Tải danh sách đề thi
function loadExamList() {
    const urlParams = new URLSearchParams(window.location.search);
    const examType = urlParams.get('type');
    
    const exams = StorageManager.getItem('exams');
    const userResults = StorageManager.getItem('userResults') || [];
    const currentUser = StorageManager.getItem('currentUser');
    
    let filteredExams = exams;
    if (examType) {
        filteredExams = exams.filter(exam => exam.type === examType);
        document.getElementById('pageTitle').textContent = `Đề thi ${examType.toUpperCase()}`;
    }
    
    const examListContainer = document.getElementById('examListContainer');
    
    if (filteredExams.length === 0) {
        examListContainer.innerHTML = '<p>Không có đề thi nào.</p>';
        return;
    }
    
    examListContainer.innerHTML = filteredExams.map(exam => {
        const userResult = userResults.find(result => 
            result.userId === currentUser.id && result.examId === exam.id
        );
        
        let resultInfo = '';
        if (userResult) {
            resultInfo = `
                <div class="exam-result">
                    <span>Điểm: ${userResult.score.toFixed(2)}</span>
                    <span>Thời gian: ${new Date(userResult.timestamp).toLocaleDateString('vi-VN')}</span>
                </div>
            `;
        }
        
        return `
            <div class="exam-item">
                <div class="exam-info">
                    <h3>${exam.name}</h3>
                    <div class="exam-meta">
                        <span>Số câu: ${exam.questionCount}</span>
                        <span>Thời gian: ${exam.duration} phút</span>
                        <span>Độ khó: ${exam.difficulty}</span>
                    </div>
                    ${resultInfo}
                </div>
                <div class="exam-actions">
                    <button class="btn-primary start-exam" data-exam-id="${exam.id}">
                        ${userResult ? 'Làm lại' : 'Bắt đầu'}
                    </button>
                </div>
            </div>
        `;
    }).join('');
    
    // Xử lý nút bắt đầu làm bài
    document.querySelectorAll('.start-exam').forEach(button => {
        button.addEventListener('click', function() {
            const examId = parseInt(this.dataset.examId);
            window.location.href = `exam-room.html?id=${examId}`;
        });
    });
    // Xử lý nút xem lịch sử
    document.querySelectorAll('.view-history').forEach(button => {
        button.addEventListener('click', function() {
            window.location.href = 'history.html';
        });
    });
    
    // Xử lý bộ lọc
    document.getElementById('subjectFilter').addEventListener('change', applyFilters);
    document.getElementById('difficultyFilter').addEventListener('change', applyFilters);
}

// Áp dụng bộ lọc
function applyFilters() {
    loadExamList();
}