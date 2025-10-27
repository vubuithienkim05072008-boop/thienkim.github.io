// Kiểm tra trạng thái đăng nhập
function checkAuth() {
    const currentUser = StorageManager.getItem('currentUser');
    if (!currentUser) {
        window.location.href = 'login.html';
        return false;
    }
    return currentUser;
}

// Đăng nhập
function login(username, password) {
    const users = StorageManager.getItem('users') || [];
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        StorageManager.setItem('currentUser', user);
        return true;
    }
    return false;
}

// Đăng ký
function register(fullName, username, password) {
    const users = StorageManager.getItem('users') || [];
    
    // Kiểm tra username đã tồn tại chưa
    if (users.find(u => u.username === username)) {
        return { success: false, message: 'Tên đăng nhập đã tồn tại' };
    }
    
    // Thêm user mới
    const newUser = {
        id: Date.now(),
        fullName,
        username,
        password,
        isAdmin: false
    };
    
    users.push(newUser);
    StorageManager.setItem('users', users);
    
    return { success: true, message: 'Đăng ký thành công' };
}

// Đăng xuất
function logout() {
    StorageManager.removeItem('currentUser');
    window.location.href = 'login.html';
}
// Kiểm tra đăng nhập cho tất cả trang
function checkAuth() {
    const currentUser = StorageManager.getItem('currentUser');
    if (!currentUser) {
        // Chuyển hướng đến trang đăng nhập
        if (!window.location.href.includes('login.html') && !window.location.href.includes('register.html')) {
            window.location.href = 'login.html';
        }
        return false;
    }
    return currentUser;
}

// Kiểm tra quyền admin
function checkAdmin() {
    const currentUser = checkAuth();
    if (!currentUser || !currentUser.isAdmin) {
        alert('Bạn không có quyền truy cập trang này');
        window.location.href = 'index.html';
        return false;
    }
    return currentUser;
}