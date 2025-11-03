document.addEventListener('DOMContentLoaded', () => {

    // --- DOM Elements (Trang Lịch sử) ---
    const historyTableBody = document.getElementById('history-table-body');
    const historyModal = document.getElementById('history-modal');
    const modalContent = document.getElementById('modal-content');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const paginationText = document.getElementById('pagination-text');
    
    // Lấy lịch sử từ localStorage (common.js)
    const predictionHistory = getHistory();

    /**
     * Hiển thị bảng lịch sử
     */
    function renderHistoryTable() {
        if (!historyTableBody) return; // Không làm gì nếu không có bảng
        
        historyTableBody.innerHTML = ''; // Xóa bảng cũ
        
        if (predictionHistory.length === 0) {
            historyTableBody.innerHTML = `<tr><td colspan="8" class="text-center py-4 text-gray-500">Chưa có dữ liệu lịch sử.</td></tr>`;
            return;
        }

        predictionHistory.forEach((entry, index) => {
            const tr = document.createElement('tr');
            tr.className = 'hover:bg-gray-50';
            
            // Định dạng ngày giờ
            const timestamp = entry.timestamp ? new Date(entry.timestamp).toLocaleString('vi-VN') : 'N/A';
            const badgeClass = entry.badge_class || 'bg-gray-100 text-gray-800';
            const riskLevel = entry.risk_level || 'Unknown';
            const probability = entry.probability ? (entry.probability * 100).toFixed(2) + '%' : 'N/A';

            tr.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${timestamp}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${badgeClass}">${riskLevel}</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${probability}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${entry.age || 'N/A'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${entry.bmi || 'N/A'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${entry.avg_glucose_level || 'N/A'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${entry.smoking_status || 'N/A'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button class="text-blue-600 hover:text-blue-900 btn-view-detail" data-index="${index}">Xem</button>
                </td>
            `;
            historyTableBody.appendChild(tr);
        });

        // Cập nhật text phân trang (ví dụ)
        if(paginationText) {
            paginationText.innerHTML = `
                Hiển thị <span class="font-medium">1</span> đến <span class="font-medium">${predictionHistory.length}</span> của <span class="font-medium">${predictionHistory.length}</span> kết quả
            `;
        }

        // Thêm listener cho các nút "Xem"
        document.querySelectorAll('.btn-view-detail').forEach(button => {
            button.addEventListener('click', showHistoryDetail);
        });
    }

    /**
     * Hiển thị modal chi tiết
     */
    function showHistoryDetail(e) {
        const index = e.target.getAttribute('data-index');
        const entry = predictionHistory[index];
        if (!entry || !modalContent || !historyModal) return;

        modalContent.textContent = JSON.stringify(entry, null, 2);
        historyModal.classList.remove('hidden');
    }

    // Đóng modal
    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', () => {
            if (historyModal) historyModal.classList.add('hidden');
        });
    }
    
    // Đóng modal khi click bên ngoài
    if (historyModal) {
        historyModal.addEventListener('click', (e) => {
            if (e.target === historyModal) {
                historyModal.classList.add('hidden');
            }
        });
    }
    
    // Render bảng lịch sử lần đầu
    renderHistoryTable();

});
