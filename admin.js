// Khởi tạo trang quản trị
function initializeAdmin() {
    // Xử lý chuyển tab
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.addEventListener('click', function(e) {
            e.preventDefault();
            const tabId = this.dataset.tab;
            
            // Ẩn tất cả các tab
            document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            
            // Hiển thị tab được chọn
            this.classList.add('active');
            document.getElementById(tabId).classList.add('active');
            
            // Tải nội dung tab
            loadTabContent(tabId);
        });
    });
    
    // Tải tab mặc định
    loadTabContent('dashboard');
}

// Tải nội dung tab
function loadTabContent(tabId) {
    const tabContent = document.getElementById(tabId);
    
    switch(tabId) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'users':
            loadUsers();
            break;
        case 'exams':
            loadExams();
            break;
        case 'questions':
            loadQuestions();
            break;
    }
}

// Tải trang tổng quan
function loadDashboard() {
    const users = StorageManager.getItem('users') || [];
    const exams = StorageManager.getItem('exams') || [];
    const userResults = StorageManager.getItem('userResults') || [];
    
    const dashboardContent = `
        <div class="stats-grid">
            <div class="stat-item">
                <span class="stat-number">${users.length}</span>
                <span class="stat-label">Người dùng</span>
            </div>
            <div class="stat-item">
                <span class="stat-number">${exams.length}</span>
                <span class="stat-label">Đề thi</span>
            </div>
            <div class="stat-item">
                <span class="stat-number">${userResults.length}</span>
                <span class="stat-label">Bài làm</span>
            </div>
        </div>
        
        <div class="recent-activity">
            <h3>Hoạt động gần đây</h3>
            <div class="activity-list">
                ${userResults.slice(-5).reverse().map(result => {
                    const user = users.find(u => u.id === result.userId);
                    const exam = exams.find(e => e.id === result.examId);
                    return `
                        <div class="activity-item">
                            <span>${user ? user.fullName : 'Người dùng đã xóa'} đã hoàn thành ${exam ? exam.name : 'Đề thi đã xóa'} với điểm ${result.score.toFixed(2)}</span>
                            <span class="activity-time">${new Date(result.timestamp).toLocaleString('vi-VN')}</span>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;
    
    document.getElementById('dashboard').innerHTML = dashboardContent;
}

// Tải danh sách người dùng
function loadUsers() {
    const users = StorageManager.getItem('users') || [];
    
    const usersContent = `
        <table class="admin-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Họ tên</th>
                    <th>Tên đăng nhập</th>
                    <th>Quyền</th>
                    <th>Thao tác</th>
                </tr>
            </thead>
            <tbody>
                ${users.map(user => `
                    <tr>
                        <td>${user.id}</td>
                        <td>${user.fullName}</td>
                        <td>${user.username}</td>
                        <td>${user.isAdmin ? 'Quản trị' : 'Người dùng'}</td>
                        <td>
                            ${!user.isAdmin ? `<button class="btn-danger delete-user" data-user-id="${user.id}">Xóa</button>` : ''}
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    document.getElementById('users').innerHTML = usersContent;
    
    // Xử lý xóa người dùng
    document.querySelectorAll('.delete-user').forEach(button => {
        button.addEventListener('click', function() {
            const userId = parseInt(this.dataset.userId);
            if (confirm('Bạn có chắc muốn xóa người dùng này?')) {
                deleteUser(userId);
            }
        });
    });
}

// Xóa người dùng
function deleteUser(userId) {
    let users = StorageManager.getItem('users');
    users = users.filter(user => user.id !== userId);
    StorageManager.setItem('users', users);
    
    // Cập nhật lại danh sách
    loadUsers();
}

// Tải danh sách đề thi - SỬA LỖI Ở ĐÂY
function loadExams() {
    const exams = StorageManager.getItem('exams') || [];
    
    const examsContent = `
        <div class="admin-actions">
            <button class="btn-primary" id="addExamBtn">Thêm đề thi</button>
        </div>
        <table class="admin-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Tên đề thi</th>
                    <th>Loại</th>
                    <th>Môn</th>
                    <th>Số câu</th>
                    <th>Thời gian</th>
                    <th>Thao tác</th>
                </tr>
            </thead>
            <tbody>
                ${exams.map(exam => `
                    <tr>
                        <td>${exam.id}</td>
                        <td>${exam.name}</td>
                        <td>${exam.type.toUpperCase()}</td>
                        <td>${exam.subject}</td>
                        <td>${exam.questionCount}</td>
                        <td>${exam.duration} phút</td>
                        <td>
                            <button class="btn-secondary edit-exam" data-exam-id="${exam.id}">Sửa</button>
                            <button class="btn-danger delete-exam" data-exam-id="${exam.id}">Xóa</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    document.getElementById('exams').innerHTML = examsContent;
    
    // SỬA LỖI: Đảm bảo sự kiện được gắn đúng cách
    const addExamBtn = document.getElementById('addExamBtn');
    if (addExamBtn) {
        addExamBtn.addEventListener('click', function() {
            console.log('Nút thêm đề thi được click');
            showExamForm();
        });
    }
    
    // Xử lý sửa đề thi
    document.querySelectorAll('.edit-exam').forEach(button => {
        button.addEventListener('click', function() {
            const examId = parseInt(this.dataset.examId);
            showExamForm(examId);
        });
    });
    
    // Xử lý xóa đề thi
    document.querySelectorAll('.delete-exam').forEach(button => {
        button.addEventListener('click', function() {
            const examId = parseInt(this.dataset.examId);
            if (confirm('Bạn có chắc muốn xóa đề thi này?')) {
                deleteExam(examId);
            }
        });
    });
}

// Hiển thị form đề thi - SỬA LỖI Ở ĐÂY
function showExamForm(examId = null) {
    console.log('showExamForm được gọi với examId:', examId);
    
    const exams = StorageManager.getItem('exams') || [];
    const exam = examId ? exams.find(e => e.id === examId) : null;
    
    const formContent = `
        <h3>${exam ? 'Sửa đề thi' : 'Thêm đề thi mới'}</h3>
        <form id="examForm">
            <div class="form-row">
                <div class="form-group">
                    <label for="examName">Tên đề thi</label>
                    <input type="text" id="examName" value="${exam ? exam.name : ''}" required>
                </div>
                <div class="form-group">
                    <label for="examType">Loại đề thi</label>
                    <select id="examType" required>
                        <option value="vact" ${exam && exam.type === 'vact' ? 'selected' : ''}>V-ACT</option>
                        <option value="vsat" ${exam && exam.type === 'vsat' ? 'selected' : ''}>VSAT</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="examSubject">Môn học</label>
                    <input type="text" id="examSubject" value="${exam ? exam.subject : ''}" required>
                </div>
                <div class="form-group">
                    <label for="examDuration">Thời gian (phút)</label>
                    <input type="number" id="examDuration" value="${exam ? exam.duration : ''}" required>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="examDifficulty">Độ khó</label>
                    <select id="examDifficulty" required>
                        <option value="Nhận biết" ${exam && exam.difficulty === 'Nhận biết' ? 'selected' : ''}>Nhận biết</option>
                        <option value="Thông hiểu" ${exam && exam.difficulty === 'Thông hiểu' ? 'selected' : ''}>Thông hiểu</option>
                        <option value="Vận dụng" ${exam && exam.difficulty === 'Vận dụng' ? 'selected' : ''}>Vận dụng</option>
                        <option value="Vận dụng cao" ${exam && exam.difficulty === 'Vận dụng cao' ? 'selected' : ''}>Vận dụng cao</option>
                    </select>
                </div>
            </div>
            <div class="form-actions">
                <button type="submit" class="btn-primary">${exam ? 'Cập nhật' : 'Thêm mới'}</button>
                <button type="button" class="btn-secondary" id="cancelExamForm">Hủy</button>
            </div>
        </form>
    `;
    
    document.getElementById('exams').innerHTML = formContent;
    
    // Xử lý submit form - SỬA LỖI: Đảm bảo sự kiện được gắn
    const examForm = document.getElementById('examForm');
    if (examForm) {
        examForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log('Form được submit');
            saveExam(examId);
        });
    }
    
    // Xử lý hủy - SỬA LỖI: Đảm bảo sự kiện được gắn
    const cancelBtn = document.getElementById('cancelExamForm');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', function() {
            console.log('Hủy form');
            loadExams();
        });
    }
}

// Lưu đề thi
function saveExam(examId = null) {
    console.log('saveExam được gọi với examId:', examId);
    
    const exams = StorageManager.getItem('exams') || [];
    
    // Lấy giá trị từ form
    const examName = document.getElementById('examName').value;
    const examType = document.getElementById('examType').value;
    const examSubject = document.getElementById('examSubject').value;
    const examDuration = parseInt(document.getElementById('examDuration').value);
    const examDifficulty = document.getElementById('examDifficulty').value;
    
    if (!examName || !examType || !examSubject || !examDuration || !examDifficulty) {
        alert('Vui lòng điền đầy đủ thông tin!');
        return;
    }
    
    const examData = {
        name: examName,
        type: examType,
        subject: examSubject,
        duration: examDuration,
        difficulty: examDifficulty,
        questions: examId ? exams.find(e => e.id === examId).questions : []
    };
    
    if (examId) {
        // Cập nhật đề thi
        const index = exams.findIndex(e => e.id === examId);
        if (index !== -1) {
            exams[index] = { ...exams[index], ...examData };
            StorageManager.setItem('exams', exams);
            alert('Cập nhật đề thi thành công!');
        }
    } else {
        // Thêm đề thi mới
        examData.id = Date.now();
        examData.questionCount = 0;
        examData.questions = [];
        exams.push(examData);
        StorageManager.setItem('exams', exams);
        alert('Thêm đề thi thành công!');
    }
    
    // Quay lại danh sách
    loadExams();
}

// Xóa đề thi
function deleteExam(examId) {
    let exams = StorageManager.getItem('exams');
    exams = exams.filter(exam => exam.id !== examId);
    StorageManager.setItem('exams', exams);
    
    // Cập nhật lại danh sách
    loadExams();
}

// Tải danh sách câu hỏi
function loadQuestions() {
    const exams = StorageManager.getItem('exams') || [];
    
    // Tạo dropdown chọn đề thi
    const examOptions = exams.map(exam => 
        `<option value="${exam.id}">${exam.name}</option>`
    ).join('');
    
    const questionsContent = `
        <div class="form-group">
            <label for="examSelect">Chọn đề thi</label>
            <select id="examSelect">
                <option value="">-- Chọn đề thi --</option>
                ${examOptions}
            </select>
        </div>
        <div id="questionsList">
            <!-- Danh sách câu hỏi sẽ được tải ở đây -->
        </div>
    `;
    
    document.getElementById('questions').innerHTML = questionsContent;
    
    // Xử lý thay đổi đề thi
    const examSelect = document.getElementById('examSelect');
    if (examSelect) {
        examSelect.addEventListener('change', function() {
            const examId = parseInt(this.value);
            if (examId) {
                loadQuestionsForExam(examId);
            } else {
                document.getElementById('questionsList').innerHTML = '';
            }
        });
    }
}

// Tải câu hỏi cho đề thi
function loadQuestionsForExam(examId) {
    const exams = StorageManager.getItem('exams') || [];
    const exam = exams.find(e => e.id === examId);
    
    if (!exam) return;
    
    const questionsContent = `
        <div class="admin-actions">
            <button class="btn-primary" id="addQuestionBtn">Thêm câu hỏi</button>
        </div>
        <div class="questions-container">
            ${exam.questions.map((question, index) => `
                <div class="question-item">
                    <div class="question-header">
                        <h4>Câu ${index + 1}: ${question.question}</h4>
                        <div class="question-actions">
                            <button class="btn-secondary edit-question" data-exam-id="${examId}" data-question-index="${index}">Sửa</button>
                            <button class="btn-danger delete-question" data-exam-id="${examId}" data-question-index="${index}">Xóa</button>
                        </div>
                    </div>
                    ${question.image ? `
                        <div class="question-image-preview">
                            <img src="${question.image}" alt="Hình ảnh câu hỏi" style="max-width: 200px; max-height: 100px; border-radius: 4px; margin: 10px 0;">
                        </div>
                    ` : ''}
                    <div class="question-meta">
                        <span>Lĩnh vực: ${question.domain}</span>
                        <span>Mức độ: ${question.level}</span>
                        <span>Loại: ${getQuestionTypeName(question.type)}</span>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    
    document.getElementById('questionsList').innerHTML = questionsContent;
    
    // Xử lý thêm câu hỏi
    const addQuestionBtn = document.getElementById('addQuestionBtn');
    if (addQuestionBtn) {
        addQuestionBtn.addEventListener('click', function() {
            showQuestionForm(examId);
        });
    }
    
    // Xử lý sửa câu hỏi
    document.querySelectorAll('.edit-question').forEach(button => {
        button.addEventListener('click', function() {
            const examId = parseInt(this.dataset.examId);
            const questionIndex = parseInt(this.dataset.questionIndex);
            showQuestionForm(examId, questionIndex);
        });
    });
    
    // Xử lý xóa câu hỏi
    document.querySelectorAll('.delete-question').forEach(button => {
        button.addEventListener('click', function() {
            const examId = parseInt(this.dataset.examId);
            const questionIndex = parseInt(this.dataset.questionIndex);
            if (confirm('Bạn có chắc muốn xóa câu hỏi này?')) {
                deleteQuestion(examId, questionIndex);
            }
        });
    });
}

// Hiển thị form câu hỏi (có trình soạn thảo toán học)
function showQuestionForm(examId, questionIndex = null) {
    const exams = StorageManager.getItem('exams') || [];
    const exam = exams.find(e => e.id === examId);
    const question = questionIndex !== null ? exam.questions[questionIndex] : null;
    
    const formContent = `
        <h3>${question ? 'Sửa câu hỏi' : 'Thêm câu hỏi mới'}</h3>
        
        <div class="form-help-link">
            <a href="#" id="showMathGuide">📚 Hướng dẫn sử dụng công thức toán học</a>
        </div>
        
        <form id="questionForm">
            <div class="form-group">
                <label for="questionText">Nội dung câu hỏi</label>
                <textarea id="questionText" class="math-editor" required>${question ? question.question : ''}</textarea>
                <div class="form-help">
                    💡 Sử dụng $$công thức$$ để hiển thị công thức trên dòng riêng, $công thức$ để hiển thị trong dòng.
                </div>
            </div>
            
            <div class="form-group">
                <label for="questionImage">URL hình ảnh (tùy chọn)</label>
                <input type="text" id="questionImage" 
                       placeholder="https://example.com/image.jpg" 
                       value="${question ? question.image : ''}">
                <small class="form-help">Nhập URL hình ảnh từ internet. Hỗ trợ định dạng: JPG, PNG, GIF</small>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="questionType">Loại câu hỏi</label>
                    <select id="questionType" required>
                        <option value="multiple-choice" ${question && question.type === 'multiple-choice' ? 'selected' : ''}>Trắc nghiệm</option>
                        <option value="true-false" ${question && question.type === 'true-false' ? 'selected' : ''}>Đúng/Sai</option>
                        <option value="fill-in" ${question && question.type === 'fill-in' ? 'selected' : ''}>Điền đáp án</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="questionDomain">Lĩnh vực</label>
                    <input type="text" id="questionDomain" value="${question ? question.domain : ''}" required>
                </div>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="questionLevel">Mức độ</label>
                    <select id="questionLevel" required>
                        <option value="Nhận biết" ${question && question.level === 'Nhận biết' ? 'selected' : ''}>Nhận biết</option>
                        <option value="Thông hiểu" ${question && question.level === 'Thông hiểu' ? 'selected' : ''}>Thông hiểu</option>
                        <option value="Vận dụng" ${question && question.level === 'Vận dụng' ? 'selected' : ''}>Vận dụng</option>
                        <option value="Vận dụng cao" ${question && question.level === 'Vận dụng cao' ? 'selected' : ''}>Vận dụng cao</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="correctAnswer">Đáp án đúng</label>
                    <input type="text" id="correctAnswer" class="math-editor" value="${question ? question.correctAnswer : ''}" required>
                </div>
            </div>
            
            <div class="form-group" id="optionsSection">
                <label for="questionOptions">Lựa chọn (mỗi lựa chọn trên một dòng)</label>
                <textarea id="questionOptions" class="math-editor">${question && question.options ? question.options.join('\n') : ''}</textarea>
                <div class="form-help">
                    💡 Mỗi lựa chọn trên một dòng riêng. Có thể sử dụng công thức toán học trong lựa chọn.
                </div>
            </div>
            
            <div class="form-group">
                <label for="questionExplanation">Giải thích</label>
                <textarea id="questionExplanation" class="math-editor">${question ? question.explanation : ''}</textarea>
            </div>
            
            <div class="form-actions">
                <button type="submit" class="btn-primary">${question ? 'Cập nhật' : 'Thêm mới'}</button>
                <button type="button" class="btn-secondary" id="cancelQuestionForm">Hủy</button>
            </div>
        </form>
        
        <!-- Math Guide Modal -->
        <div id="mathGuideModal" class="modal">
            <div class="modal-content" style="max-width: 800px;">
                <span class="close">&times;</span>
                <h3>📚 Hướng dẫn sử dụng công thức toán học</h3>
                <div class="math-guide-content">
                    <div class="guide-section">
                        <h4>🔤 Cú pháp cơ bản</h4>
                        <table class="guide-table">
                            <tr>
                                <th>Mục đích</th>
                                <th>Cú pháp</th>
                                <th>Kết quả</th>
                            </tr>
                            <tr>
                                <td>Công thức trong dòng</td>
                                <td><code>$E = mc^2$</code></td>
                                <td>$E = mc^2$</td>
                            </tr>
                            <tr>
                                <td>Công thức riêng dòng</td>
                                <td><code>$$x = \frac{-b \pm \sqrt{b^2-4ac}}{2a}$$</code></td>
                                <td>$$x = \frac{-b \pm \sqrt{b^2-4ac}}{2a}$$</td>
                            </tr>
                        </table>
                    </div>
                    
                    <div class="guide-section">
                        <h4>🧮 Công thức thường dùng</h4>
                        <div class="guide-examples">
                            <div class="example">
                                <strong>Phân số:</strong>
                                <code>\frac{a}{b}</code> → $\frac{a}{b}$
                            </div>
                            <div class="example">
                                <strong>Căn bậc 2:</strong>
                                <code>\sqrt{x}</code> → $\sqrt{x}$
                            </div>
                            <div class="example">
                                <strong>Căn bậc n:</strong>
                                <code>\sqrt[n]{x}</code> → $\sqrt[n]{x}$
                            </div>
                            <div class="example">
                                <strong>Số mũ:</strong>
                                <code>x^{2}</code> → $x^{2}$
                            </div>
                            <div class="example">
                                <strong>Chỉ số dưới:</strong>
                                <code>x_{1}</code> → $x_{1}$
                            </div>
                            <div class="example">
                                <strong>Tích phân:</strong>
                                <code>\int_{a}^{b} f(x)dx</code> → $\int_{a}^{b} f(x)dx$
                            </div>
                            <div class="example">
                                <strong>Đạo hàm:</strong>
                                <code>\frac{dy}{dx}</code> → $\frac{dy}{dx}$
                            </div>
                            <div class="example">
                                <strong>Tổng:</strong>
                                <code>\sum_{i=1}^{n} i</code> → $\sum_{i=1}^{n} i$
                            </div>
                        </div>
                    </div>
                    
                    <div class="guide-section">
                        <h4>🔢 Ký hiệu toán học</h4>
                        <div class="symbol-grid">
                            <div class="symbol-item"><code>\alpha</code> → $\alpha$</div>
                            <div class="symbol-item"><code>\beta</code> → $\beta$</div>
                            <div class="symbol-item"><code>\gamma</code> → $\gamma$</div>
                            <div class="symbol-item"><code>\pi</code> → $\pi$</div>
                            <div class="symbol-item"><code>\infty</code> → $\infty$</div>
                            <div class="symbol-item"><code>\pm</code> → $\pm$</div>
                            <div class="symbol-item"><code>\times</code> → $\times$</div>
                            <div class="symbol-item"><code>\div</code> → $\div$</div>
                            <div class="symbol-item"><code>\leq</code> → $\leq$</div>
                            <div class="symbol-item"><code>\geq</code> → $\geq$</div>
                            <div class="symbol-item"><code>\neq</code> → $\neq$</div>
                            <div class="symbol-item"><code>\approx</code> → $\approx$</div>
                            <div class="symbol-item"><code>\angle</code> → $\angle$</div>
                            <div class="symbol-item"><code>\triangle</code> → $\triangle$</div>
                            <div class="symbol-item"><code>\circ</code> → $\circ$</div>
                            <div class="symbol-item"><code>\perp</code> → $\perp$</div>
                            <div class="symbol-item"><code>\parallel</code> → $\parallel$</div>
                        </div>
                    </div>
                    
                    <div class="guide-section">
                        <h4>💡 Ví dụ hoàn chỉnh</h4>
                        <div class="complete-example">
                            <p><strong>Nhập:</strong></p>
                            <pre>Giải phương trình: $$ax^2 + bx + c = 0$$
Nghiệm của phương trình là: $$x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$$</pre>
                            <p><strong>Kết quả:</strong></p>
                            <div style="border: 1px solid #e5e7eb; padding: 15px; border-radius: 8px;">
                                Giải phương trình: $$ax^2 + bx + c = 0$$
                                Nghiệm của phương trình là: $$x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$$
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('questionsList').innerHTML = formContent;
    // Khởi tạo trình soạn thảo toán học
    setTimeout(() => {
    initMathEditors();
    
    // Render MathJax cho modal hướng dẫn nếu có
    const modal = document.getElementById('mathGuideModal');
    if (modal) {
        window.mathJaxHelper.queueRender(modal);
    }
}, 100);
    
    // Hiển/ẩn phần lựa chọn tùy theo loại câu hỏi
    const questionTypeSelect = document.getElementById('questionType');
    if (questionTypeSelect) {
        questionTypeSelect.addEventListener('change', toggleOptionsSection);
        toggleOptionsSection(); // Gọi lần đầu để thiết lập trạng thái ban đầu
    }
    // Xử lý hiển thị modal hướng dẫn
    const showMathGuide = document.getElementById('showMathGuide');
    if (showMathGuide) {
        showMathGuide.addEventListener('click', function(e) {
            e.preventDefault();
            const modal = document.getElementById('mathGuideModal');
            if (modal) {
                modal.style.display = 'block';
                // Render MathJax trong modal
                setTimeout(() => {
                    renderMathInElement(modal);
                }, 100);
            }
        });
    }
    
    // Xử lý đóng modal
    const closeBtn = document.querySelector('#mathGuideModal .close');
    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            const modal = document.getElementById('mathGuideModal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    }
    
    // Đóng modal khi click bên ngoài
    window.addEventListener('click', function(event) {
        const modal = document.getElementById('mathGuideModal');
        if (modal && event.target == modal) {
            modal.style.display = 'none';
        }
    });
    
    // Xử lý submit form
    const questionForm = document.getElementById('questionForm');
    if (questionForm) {
        questionForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveQuestion(examId, questionIndex);
        });
    }
    
    // Xử lý hủy
    const cancelBtn = document.getElementById('cancelQuestionForm');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', function() {
            loadQuestionsForExam(examId);
        });
    }
}

// Hiển/ẩn phần lựa chọn
function toggleOptionsSection() {
    const questionType = document.getElementById('questionType').value;
    const optionsSection = document.getElementById('optionsSection');
    
    if (questionType === 'fill-in') {
        optionsSection.style.display = 'none';
    } else {
        optionsSection.style.display = 'block';
    }
}

// Lưu câu hỏi
function saveQuestion(examId, questionIndex = null) {
    const exams = StorageManager.getItem('exams') || [];
    const examIndex = exams.findIndex(e => e.id === examId);
    
    // Lấy giá trị từ form
    const questionText = document.getElementById('questionText').value;
    const questionImage = document.getElementById('questionImage').value;
    const questionType = document.getElementById('questionType').value;
    const questionDomain = document.getElementById('questionDomain').value;
    const questionLevel = document.getElementById('questionLevel').value;
    const correctAnswer = document.getElementById('correctAnswer').value;
    const questionExplanation = document.getElementById('questionExplanation').value;
    
    if (!questionText || !questionType || !questionDomain || !questionLevel || !correctAnswer) {
        alert('Vui lòng điền đầy đủ thông tin!');
        return;
    }
    
    const questionData = {
        question: questionText,
        image: questionImage,
        type: questionType,
        domain: questionDomain,
        level: questionLevel,
        correctAnswer: correctAnswer,
        explanation: questionExplanation
    };
    
    // Xử lý options tùy theo loại câu hỏi
    if (questionData.type !== 'fill-in') {
        const optionsText = document.getElementById('questionOptions').value;
        questionData.options = optionsText.split('\n').filter(opt => opt.trim() !== '');
        
        if (questionData.options.length === 0) {
            alert('Vui lòng nhập ít nhất một lựa chọn!');
            return;
        }
    }
    
    if (questionIndex !== null) {
        // Cập nhật câu hỏi
        exams[examIndex].questions[questionIndex] = {
            ...exams[examIndex].questions[questionIndex],
            ...questionData
        };
        alert('Cập nhật câu hỏi thành công!');
    } else {
        // Thêm câu hỏi mới
        questionData.id = Date.now();
        exams[examIndex].questions.push(questionData);
        exams[examIndex].questionCount = exams[examIndex].questions.length;
        alert('Thêm câu hỏi thành công!');
    }
    
    StorageManager.setItem('exams', exams);
    loadQuestionsForExam(examId);
}

// Xóa câu hỏi
function deleteQuestion(examId, questionIndex) {
    const exams = StorageManager.getItem('exams') || [];
    const examIndex = exams.findIndex(e => e.id === examId);
    
    exams[examIndex].questions.splice(questionIndex, 1);
    exams[examIndex].questionCount = exams[examIndex].questions.length;
    
    StorageManager.setItem('exams', exams);
    loadQuestionsForExam(examId);
}

// Lấy tên loại câu hỏi
function getQuestionTypeName(type) {
    switch(type) {
        case 'multiple-choice': return 'Trắc nghiệm';
        case 'true-false': return 'Đúng/Sai';
        case 'fill-in': return 'Điền đáp án';
        default: return type;
    }
}