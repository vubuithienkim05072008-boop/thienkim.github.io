// Math Editor Utility
class MathEditor {
  constructor(textareaId, previewId) {
    this.textarea = document.getElementById(textareaId);
    this.preview = document.getElementById(previewId);
    this.init();
  }

  init() {
    // Tạo toolbar
    this.createToolbar();

    // Xử lý sự kiện input
    this.textarea.addEventListener("input", () => {
      this.updatePreview();
    });

    // Cập nhật preview ban đầu
    this.updatePreview();
  }

  createToolbar() {
    const toolbar = document.createElement("div");
    toolbar.className = "math-toolbar";
    toolbar.innerHTML = `
            <div class="toolbar-section">
                <strong>Công thức toán học:</strong>
            </div>
            <div class="toolbar-buttons">
                <button type="button" class="math-btn" data-insert="\\frac{}{}">Phân số</button>
                <button type="button" class="math-btn" data-insert="\\sqrt{}">Căn bậc 2</button>
                <button type="button" class="math-btn" data-insert="^{}">Mũ</button>
                <button type="button" class="math-btn" data-insert="_{}">Chỉ số dưới</button>
                <button type="button" class="math-btn" data-insert="\\pi">π</button>
                <button type="button" class="math-btn" data-insert="\\alpha">α</button>
                <button type="button" class="math-btn" data-insert="\\beta">β</button>
                <button type="button" class="math-btn" data-insert="\\gamma">γ</button>
                <button type="button" class="math-btn" data-insert="\\infty">∞</button>
                <button type="button" class="math-btn" data-insert="\\pm">±</button>
                <button type="button" class="math-btn" data-insert="\\times">×</button>
                <button type="button" class="math-btn" data-insert="\\div">÷</button>
                <button type="button" class="math-btn" data-insert="\\leq">≤</button>
                <button type="button" class="math-btn" data-insert="\\geq">≥</button>
                <button type="button" class="math-btn" data-insert="\\neq">≠</button>
                <button type="button" class="math-btn" data-insert="\\approx">≈</button>
            </div>
            <div class="toolbar-section">
                <strong>Ký tự đặc biệt:</strong>
            </div>
            <div class="toolbar-buttons">
                <button type="button" class="math-btn" data-insert="\\angle">∠</button>
                <button type="button" class="math-btn" data-insert="\\triangle">△</button>
                <button type="button" class="math-btn" data-insert="\\circ">°</button>
                <button type="button" class="math-btn" data-insert="\\degree">°</button>
                <button type="button" class="math-btn" data-insert="\\perp">⊥</button>
                <button type="button" class="math-btn" data-insert="\\parallel">∥</button>
                <button type="button" class="math-btn" data-insert="\\sum">∑</button>
                <button type="button" class="math-btn" data-insert="\\int">∫</button>
                <button type="button" class="math-btn" data-insert="\\lim">lim</button>
            </div>
            <div class="toolbar-help">
                <small>💡 <strong>Mẹo:</strong> Sử dụng $$...$$ cho công thức riêng dòng và $...$ cho công thức trong dòng</small>
            </div>
        `;

    // Chèn toolbar trước textarea
    this.textarea.parentNode.insertBefore(toolbar, this.textarea);

    // Xử lý sự kiện click nút
    toolbar.querySelectorAll(".math-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.insertAtCursor(btn.dataset.insert);
      });
    });
  }

  insertAtCursor(text) {
    const start = this.textarea.selectionStart;
    const end = this.textarea.selectionEnd;
    const value = this.textarea.value;

    this.textarea.value =
      value.substring(0, start) + text + value.substring(end);

    // Đặt con trỏ vào giữa {} nếu có
    const newCursorPos = start + text.length;
    this.textarea.setSelectionRange(newCursorPos, newCursorPos);
    this.textarea.focus();

    this.updatePreview();
  }

  updatePreview() {
    if (this.preview) {
      this.preview.innerHTML = this.textarea.value;
      // Render MathJax
      if (window.MathJax) {
        MathJax.typesetPromise([this.preview]).catch((err) => {
          console.log("MathJax error:", err);
        });
      }
    }
  }

  getValue() {
    return this.textarea.value;
  }

  setValue(value) {
    this.textarea.value = value;
    this.updatePreview();
  }
}

// Khởi tạo math editor cho các trường cần thiết
function initMathEditors() {
  // Tự động khởi tạo cho các textarea có class 'math-editor'
  document.querySelectorAll("textarea.math-editor").forEach((textarea) => {
    const previewId = textarea.id + "-preview";
    const previewDiv = document.createElement("div");
    previewDiv.className = "math-preview";
    previewDiv.id = previewId;
    previewDiv.innerHTML = "<em>Xem trước công thức sẽ xuất hiện ở đây...</em>";

    textarea.parentNode.insertBefore(previewDiv, textarea.nextSibling);

    new MathEditor(textarea.id, previewId);
  });
}

// Hàm hiển thị công thức toán trong nội dung
function renderMathInElement(element) {
  if (window.MathJax && element) {
    MathJax.typesetPromise([element]).catch((err) => {
      console.log("MathJax render error:", err);
    });
  }
}
