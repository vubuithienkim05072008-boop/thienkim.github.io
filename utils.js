// Hàm tiện ích để quản lý LocalStorage
const StorageManager = {
  // Lưu dữ liệu
  setItem: function (key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  // Lấy dữ liệu
  getItem: function (key) {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  },

  // Xóa dữ liệu
  removeItem: function (key) {
    localStorage.removeItem(key);
  },

  // Kiểm tra tồn tại
  hasItem: function (key) {
    return localStorage.getItem(key) !== null;
  },
};

// Khởi tạo dữ liệu mẫu nếu chưa có
function initializeData() {
  if (!StorageManager.hasItem("users")) {
    StorageManager.setItem("users", [
      {
        id: 1,
        username: "admin",
        password: "admin123",
        fullName: "Quản trị viên",
        isAdmin: true,
      },
    ]);
  }

  if (!StorageManager.hasItem("exams")) {
    StorageManager.setItem("exams", [
      {
        id: 1,
        name: "V-ACT - Đề thi mẫu Toán học",
        type: "vact",
        subject: "Toán học",
        questionCount: 5,
        duration: 15,
        difficulty: "Nhận biết",
        questions: [
          {
            id: 1,
            type: "multiple-choice",
            question: "Tìm nghiệm của phương trình: x² - 5x + 6 = 0",
            image:
              "https://via.placeholder.com/400x200/3B82F6/FFFFFF?text=Phương+trình+bậc+hai",
            options: [
              "x = 2, x = 3",
              "x = 1, x = 6",
              "x = -2, x = -3",
              "x = -1, x = -6",
            ],
            correctAnswer: "x = 2, x = 3",
            explanation:
              "Phương trình bậc hai có dạng ax² + bx + c = 0. Ta có: Δ = b² - 4ac = 25 - 24 = 1. Nghiệm: x = (5 ± 1)/2 → x = 2 hoặc x = 3.",
            domain: "Đại số",
            level: "Nhận biết",
          },
          {
            id: 2,
            type: "true-false",
            question: "Hàm số y = x³ đồng biến trên toàn bộ tập số thực R",
            image:
              "https://via.placeholder.com/400x200/10B981/FFFFFF?text=Đồ+thị+hàm+số",
            options: ["Đúng", "Sai"],
            correctAnswer: "Đúng",
            explanation:
              "Đạo hàm y' = 3x² ≥ 0 với mọi x ∈ R, và y' = 0 chỉ tại x = 0 nên hàm số đồng biến trên R.",
            domain: "Giải tích",
            level: "Thông hiểu",
          },
          {
            id: 3,
            type: "fill-in",
            question: "Tính đạo hàm của hàm số y = sin(x) tại x = π/2",
            image: "",
            correctAnswer: "0",
            explanation: "y' = cos(x). Thay x = π/2 ta được: cos(π/2) = 0.",
            domain: "Đạo hàm",
            level: "Vận dụng",
          },
          {
            id: 4,
            type: "multiple-choice",
            question:
              "Cho tam giác ABC vuông tại A, AB = 3cm, AC = 4cm. Độ dài cạnh BC là:",
            image:
              "https://via.placeholder.com/400x200/8B5CF6/FFFFFF?text=Tam+giác+vuông",
            options: ["5cm", "6cm", "7cm", "8cm"],
            correctAnswer: "5cm",
            explanation:
              "Áp dụng định lý Pythagoras: BC² = AB² + AC² = 3² + 4² = 9 + 16 = 25 → BC = 5cm.",
            domain: "Hình học",
            level: "Nhận biết",
          },
          {
            id: 5,
            type: "true-false",
            question: "Tập xác định của hàm số y = √(x-1) là [1, +∞)",
            image: "",
            options: ["Đúng", "Sai"],
            correctAnswer: "Đúng",
            explanation:
              "Điều kiện xác định: x - 1 ≥ 0 ⇔ x ≥ 1. Vậy tập xác định là [1, +∞).",
            domain: "Hàm số",
            level: "Thông hiểu",
          },
          {
            id: 6,
            type: "multiple-choice",
            question: "Tính đạo hàm của hàm số $f(x) = x^2 + 3x - 5$",
            image: "",
            options: [
              "$f\\(x) = 2x + 3$",
              "$f\\(x) = 2x - 3$",
              "$f\\(x) = x^2 + 3$",
              "$f\\(x) = 2x^2 + 3$",
            ],
            correctAnswer: "$f\\(x) = 2x + 3$",
            explanation:
              "Áp dụng công thức đạo hàm: $(x^n)\\prime = n x^{n-1}$. Ta có: $f\\prime(x) = 2x + 3$",
            domain: "Đạo hàm",
            level: "Vận dụng",
          },
        ],
      },
    ]);
  }

  if (!StorageManager.hasItem("userResults")) {
    const sampleResults = [
      {
        id: 1,
        userId: 1, // admin
        examId: 1,
        examName: "V-ACT - Đề thi mẫu Toán học",
        score: 8.5,
        answers: ["x = 2, x = 3", "Đúng", "1.5", "5cm", "Đúng"],
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 ngày trước
      },
      {
        id: 2,
        userId: 1,
        examId: 1,
        examName: "V-ACT - Đề thi mẫu Toán học",
        score: 7.0,
        answers: ["x = 1, x = 6", "Sai", "0", "5cm", "Đúng"],
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 ngày trước
      },
    ];
    StorageManager.setItem("userResults", []);
  }

  if (!StorageManager.hasItem("visitCount")) {
    StorageManager.setItem("visitCount", 0);
  }
}

// Tăng số lượt truy cập
function incrementVisitCount() {
  let count = StorageManager.getItem("visitCount") || 0;
  count++;
  StorageManager.setItem("visitCount", count);
  return count;
}

// Lấy số lượt truy cập
function getVisitCount() {
  return StorageManager.getItem("visitCount") || 0;
}
