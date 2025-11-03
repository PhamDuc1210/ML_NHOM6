// --- Tiện ích Toàn cục (Global Utilities) ---

/**
 * Hiển thị thông báo (toast)
 * @param {string} message - Nội dung thông báo
 * @param {boolean} isError - Là lỗi (true) hay thành công (false)
 */
function showToast(message, isError = false) {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) return; // Không hiển thị toast nếu không tìm thấy container

    const toastId = 'toast-' + Date.now();
    const bgColor = isError ? 'bg-red-500' : 'bg-green-500';
    
    const toast = document.createElement('div');
    toast.id = toastId;
    toast.className = `p-4 ${bgColor} text-white rounded-lg shadow-lg flex justify-between items-center transition-all duration-300 transform opacity-0 translate-x-10`;
    
    toast.innerHTML = `
        <span>${message}</span>
        <button class="ml-4 text-white font-bold">&times;</button>
    `;
    
    toast.querySelector('button').addEventListener('click', () => {
        removeToast(toastId);
    });
    
    toastContainer.appendChild(toast);
    
    // Hiệu ứng xuất hiện
    setTimeout(() => {
        toast.classList.remove('opacity-0', 'translate-x-10');
        toast.classList.add('opacity-100', 'translate-x-0');
    }, 10); // delay nhỏ để transition hoạt động

    // Tự động ẩn sau 5 giây
    setTimeout(() => {
        removeToast(toastId);
    }, 5000);
}

/**
 * Xóa toast
 */
function removeToast(toastId) {
    const toast = document.getElementById(toastId);
    if (toast) {
        // Hiệu ứng biến mất
        toast.classList.add('opacity-0');
        setTimeout(() => {
            toast.remove();
        }, 300); // Chờ transition hoàn tất
    }
}


// --- Quản lý Lịch sử (Storage) ---
// Dữ liệu mẫu ban đầu
const initialHistory = [
    {
        timestamp: new Date('2025-11-03T19:30:00Z'),
        risk_level: 'High',
        probability: 0.78,
        age: 67,
        bmi: 36.6,
        avg_glucose_level: 228.69,
        smoking_status: 'formerly_smoked',
        gender: 'Male',
        hypertension: 0,
        heart_disease: 1,
        ever_married: 'Yes',
        work_type: 'Private',
        Residence_type: 'Urban',
        badge_class: 'bg-red-100 text-red-800'
    }
];

/**
 * Lấy lịch sử từ localStorage
 */
function getHistory() {
    const history = localStorage.getItem('predictionHistory');
    if (history) {
        // Cần parse lại Date objects vì JSON.stringify làm mất kiểu Date
        const parsed = JSON.parse(history);
        parsed.forEach(e => e.timestamp = new Date(e.timestamp));
        return parsed;
    } else {
        // Nếu chưa có, tạo mới từ dữ liệu mẫu
        localStorage.setItem('predictionHistory', JSON.stringify(initialHistory));
        return initialHistory;
    }
}

/**
 * Lưu lịch sử vào localStorage
 */
function saveHistory(history) {
    localStorage.setItem('predictionHistory', JSON.stringify(history));
}

/**
 * Thêm một mục mới vào lịch sử
 */
function addHistoryEntry(entry) {
    let history = getHistory();
    history.unshift(entry); // Thêm vào đầu
    saveHistory(history);
}


// --- Logic Điều hướng (Navigation) ---
// Tự động đánh dấu "active" cho link điều hướng
document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelectorAll('.nav-link');
    // Lấy tên tệp, ví dụ: "index.html" hoặc "history.html"
    const currentPath = window.location.pathname.split('/').pop(); 
    
    const activeClasses = ['bg-blue-600', 'text-white'];
    const inactiveClasses = ['text-gray-600', 'hover:bg-gray-100', 'hover:text-gray-900'];

    navLinks.forEach(link => {
        const linkPath = link.getAttribute('href');
        
        // So sánh
        // Xử lý trường hợp đặc biệt cho "index.html" (có thể là "/" hoặc "index.html")
        if ((linkPath === 'index.html' && (currentPath === 'index.html' || currentPath === '')) || linkPath === currentPath) {
            link.classList.add(...activeClasses);
            link.classList.remove(...inactiveClasses);
        } else {
            link.classList.add(...inactiveClasses);
            link.classList.remove(...activeClasses);
        }
    });
});
