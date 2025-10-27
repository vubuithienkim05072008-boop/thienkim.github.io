// Tải lịch sử làm bài
function loadHistory() {
    const userResults = StorageManager.getItem('userResults') || [];
    const exams = StorageManager.getItem('exams') || [];
    const currentUser = StorageManager.getItem('currentUser');
    
    // Lọc kết quả của user hiện tại
    const userHistory = userResults.filter(result => result.userId === currentUser.id);
    
    // Áp dụng bộ lọc
    const filteredHistory = applyHistoryFilters(userHistory);
    
    // Hiển thị thống kê
    displayHistoryStats(userHistory);
    
    // Hiển thị danh sách
    displayHistoryList(filteredHistory, exams);
}

// Áp dụng bộ lọc
function applyHistoryFilters(history) {
    const examTypeFilter = document.getElementById('examTypeFilter').value;
    const timeFilter = document.getElementById('timeFilter').value;
    
    let filtered = history;
    
    // Lọc theo loại kỳ thi
    if (examTypeFilter) {
        const exams = StorageManager.getItem('exams');
        filtered = filtered.filter(result => {
            const exam = exams.find(e => e.id === result.examId);
            return exam && exam.type === examTypeFilter;
        });
    }
    
    // Lọc theo thời gian
    if (timeFilter) {
        const now = new Date();
        let startDate;
        
        switch (timeFilter) {
            case 'week':
                startDate = new Date(now.setDate(now.getDate() - 7));
                break;
            case 'month':
                startDate = new Date(now.setMonth(now.getMonth() - 1));
                break;
            case 'year':
                startDate = new Date(now.setFullYear(now.getFullYear() - 1));
                break;
        }
        
        filtered = filtered.filter(result => {
            const resultDate = new Date(result.timestamp);
            return resultDate >= startDate;
        });
    }
    
    return filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

// Hiển thị thống kê
function displayHistoryStats(history) {
    document.getElementById('totalExams').textContent = history.length;
    
    if (history.length > 0) {
        const averageScore = history.reduce((sum, result) => sum + result.score, 0) / history.length;
        const bestScore = Math.max(...history.map(result => result.score));
        
        document.getElementById('averageScore').textContent = averageScore.toFixed(2);
        document.getElementById('bestScore').textContent = bestScore.toFixed(2);
    } else {
        document.getElementById('averageScore').textContent = '0';
        document.getElementById('bestScore').textContent = '0';
    }
    
    // Cập nhật sự kiện filter
    document.getElementById('examTypeFilter').addEventListener('change', loadHistory);
    document.getElementById('timeFilter').addEventListener('change', loadHistory);
}

// Hiển thị danh sách lịch sử
function displayHistoryList(history, exams) {
    const container = document.getElementById('historyList');
    
    if (history.length === 0) {
        container.innerHTML = `
            <div class="no-history">
                <div class="icon">📚</div>
                <h3>Chưa có bài làm nào</h3>
                <p>Hãy bắt đầu làm bài thi để xem lịch sử tại đây</p>
                <button class="btn-primary" onclick="window.location.href='exam-list.html'">
                    Làm bài ngay
                </button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = history.map(result => {
        const exam = exams.find(e => e.id === result.examId);
        if (!exam) return '';
        
        const date = new Date(result.timestamp);
        const scoreColor = result.score >= 8 ? '#10b981' : result.score >= 6 ? '#2563eb' : result.score >= 4 ? '#f59e0b' : '#dc2626';
        
        return `
            <div class="history-item">
                <div class="history-header">
                    <div class="history-exam-info">
                        <h3>${exam.name}</h3>
                        <div class="history-meta">
                            <span>Môn: ${exam.subject}</span>
                            <span>Số câu: ${exam.questionCount}</span>
                            <span>Thời gian: ${exam.duration} phút</span>
                        </div>
                    </div>
                    <div class="history-score">
                        <div class="score-value" style="color: ${scoreColor}">
                            ${result.score.toFixed(2)}
                        </div>
                        <div class="score-date">
                            ${date.toLocaleDateString('vi-VN')} - ${date.toLocaleTimeString('vi-VN')}
                        </div>
                    </div>
                </div>
                <div class="history-actions">
                    <button class="btn-primary view-detail" data-result-id="${result.id}">
                        Xem chi tiết
                    </button>
                    <button class="btn-secondary retry-exam" data-exam-id="${exam.id}">
                        Làm lại
                    </button>
                </div>
            </div>
        `;
    }).join('');
    
    // Thêm sự kiện xem chi tiết
    document.querySelectorAll('.view-detail').forEach(button => {
        button.addEventListener('click', function() {
            const resultId = parseInt(this.dataset.resultId);
            viewResultDetail(resultId);
        });
    });
    
    // Thêm sự kiện làm lại
    document.querySelectorAll('.retry-exam').forEach(button => {
        button.addEventListener('click', function() {
            const examId = parseInt(this.dataset.examId);
            retryExam(examId);
        });
    });
}

// Xem chi tiết kết quả
function viewResultDetail(resultId) {
    window.location.href = `result.html?resultId=${resultId}`;
}

// Làm lại đề thi
function retryExam(examId) {
    if (confirm('Bạn có chắc muốn làm lại đề thi này? Kết quả cũ sẽ vẫn được lưu trong lịch sử.')) {
        window.location.href = `exam-room.html?id=${examId}`;
    }
}