// MathJax Utility Functions - FIXED VERSION
class MathJaxHelper {
    constructor() {
        this.isReady = false;
        this.queue = [];
        this.init();
    }

    init() {
        // Đợi MathJax tải
        this.waitForMathJax();
    }

    waitForMathJax() {
        let attempts = 0;
        const maxAttempts = 50; // 5 giây
        
        const checkMathJax = () => {
            attempts++;
            
            if (window.MathJax) {
                console.log('✅ MathJax loaded successfully');
                this.setupMathJax();
                return;
            }
            
            if (attempts < maxAttempts) {
                setTimeout(checkMathJax, 100);
            } else {
                console.warn('❌ MathJax failed to load after 5 seconds');
                this.isReady = true; // Vẫn coi là ready để xử lý queue
                this.processQueue();
            }
        };
        
        setTimeout(checkMathJax, 100);
    }

    setupMathJax() {
        // Kiểm tra phiên bản MathJax và thiết lập phù hợp
        if (window.MathJax.version) {
            console.log(`📦 MathJax version: ${window.MathJax.version}`);
        }
        
        // Đối với MathJax 3.x
        if (window.MathJax.startup && window.MathJax.startup.promise) {
            window.MathJax.startup.promise
                .then(() => {
                    console.log('🎯 MathJax startup completed');
                    this.isReady = true;
                    this.processQueue();
                })
                .catch(error => {
                    console.error('MathJax startup error:', error);
                    this.isReady = true;
                    this.processQueue();
                });
        } else if (window.MathJax.typesetPromise) {
            // Đã sẵn sàng
            this.isReady = true;
            this.processQueue();
        } else {
            // Fallback
            console.warn('⚠️ Using MathJax fallback mode');
            this.isReady = true;
            this.processQueue();
        }
    }

    processQueue() {
        while (this.queue.length > 0) {
            const { element, callback } = this.queue.shift();
            this.renderMath(element).then(callback).catch(err => {
                console.error('Queue processing error:', err);
            });
        }
    }

    async renderMath(element) {
        if (!element) return;

        try {
            if (this.isReady && window.MathJax) {
                // Thử các phương thức render khác nhau
                if (typeof window.MathJax.typesetPromise === 'function') {
                    await window.MathJax.typesetPromise([element]);
                } else if (typeof window.MathJax.typeset === 'function') {
                    window.MathJax.typeset([element]);
                } else {
                    this.fallbackRender(element);
                }
            } else {
                this.fallbackRender(element);
            }
        } catch (error) {
            console.error('MathJax render error:', error);
            this.fallbackRender(element);
        }
    }

    fallbackRender(element) {
        if (!element) return;
        
        try {
            const html = element.innerHTML;
            const cleanedHtml = html
                .replace(/\$\$(.*?)\$\$/g, '<span class="math-fallback">$1</span>')
                .replace(/\$(.*?)\$/g, '<span class="math-fallback">$1</span>')
                .replace(/\\frac{(.*?)}{(.*?)}/g, '($1)/($2)')
                .replace(/\\sqrt{(.*?)}/g, '√($1)')
                .replace(/\\sqrt\[(.*?)\]{(.*?)}/g, '$1√($2)')
                .replace(/\\pi/g, 'π')
                .replace(/\\alpha/g, 'α')
                .replace(/\\beta/g, 'β')
                .replace(/\\gamma/g, 'γ')
                .replace(/\\infty/g, '∞')
                .replace(/\\pm/g, '±')
                .replace(/\\times/g, '×')
                .replace(/\\div/g, '÷')
                .replace(/\\leq/g, '≤')
                .replace(/\\geq/g, '≥')
                .replace(/\\neq/g, '≠')
                .replace(/\\approx/g, '≈')
                .replace(/\\angle/g, '∠')
                .replace(/\\triangle/g, '△')
                .replace(/\\circ/g, '°')
                .replace(/\\perp/g, '⊥')
                .replace(/\\parallel/g, '∥')
                .replace(/\\sum/g, '∑')
                .replace(/\\int/g, '∫')
                .replace(/\\lim/g, 'lim');
            
            element.innerHTML = cleanedHtml;
        } catch (error) {
            console.error('Fallback render error:', error);
        }
    }

    queueRender(element, callback = () => {}) {
        this.queue.push({ element, callback });
        if (this.isReady) {
            this.processQueue();
        }
    }
}

// Khởi tạo global MathJax helper
window.mathJaxHelper = new MathJaxHelper();

// Hàm render MathJax an toàn
function renderMathInElement(element) {
    if (window.mathJaxHelper) {
        window.mathJaxHelper.queueRender(element);
    } else {
        // Fallback nếu helper chưa sẵn sàng
        setTimeout(() => renderMathInElement(element), 100);
    }
}

// Hàm kiểm tra trạng thái MathJax
function isMathJaxReady() {
    return window.mathJaxHelper && window.mathJaxHelper.isReady;
}