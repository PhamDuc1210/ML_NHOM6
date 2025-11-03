document.addEventListener('DOMContentLoaded', () => {

    // --- Biến toàn cục và DOM Elements ---
    const form = document.getElementById('predict-form');
    const btnPredict = document.getElementById('btn-predict');
    const btnPredictText = document.getElementById('btn-predict-text');
    const spinner = document.getElementById('spinner');
    const resultCard = document.getElementById('result-card');
    const riskBadge = document.getElementById('risk-badge');
    const riskProbability = document.getElementById('risk-probability');
    const topFactorsList = document.getElementById('top-factors');
    const btnDemo = document.getElementById('btn-demo');
    const btnReset = document.getElementById('btn-reset');
    const btnCopyJson = document.getElementById('btn-copy-json');
    const copyJsonArea = document.getElementById('copy-json-area');
    const toastContainer = document.getElementById('toast-container');
    const historyTableBody = document.getElementById('history-table-body');
    const historyModal = document.getElementById('history-modal');
    const modalContent = document.getElementById('modal-content');
    const modalCloseBtn = document.getElementById('modal-close-btn');

    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page');

    let jsonToCopy = {}; // Lưu trữ request/response để copy
    let predictionHistory = [
        // Dữ liệu mẫu ban đầu
        {
            timestamp: new Date('2025-11-03T19:30:00Z'),
            risk_level: 'High',
            probability: 0.78,
            age: 67,
            bmi: 36.6,
            avg_glucose_level: 228.69,
            smoking_status: 'formerly_smoked',
            // ... (thêm các trường khác từ form)
            gender: 'Male',
            hypertension: 0,
            heart_disease: 1,
            ever_married: 'Yes',
            work_type: 'Private',
            Residence_type: 'Urban'
        }
    ];

    // --- Logic Điều hướng (Navigation) ---
    function showPage(pageId) {
        // Ẩn tất cả các trang
        pages.forEach(page => page.classList.remove('active'));
        
        // Hiển thị trang được yêu cầu
        const activePage = document.getElementById(pageId);
        if (activePage) {
            activePage.classList.add('active');
        }

        // Cập nhật trạng thái active cho nav link
        navLinks.forEach(link => {
            if (link.hash === `#${pageId}`) {
                link.classList.add('bg-blue-600', 'text-white');
                link.classList.remove('text-gray-600', 'hover:bg-gray-100', 'hover:text-gray-900');
            } else {
                link.classList.remove('bg-blue-600', 'text-white');
                link.classList.add('text-gray-600', 'hover:bg-gray-100', 'hover:text-gray-900');
            }
        });
    }

    // Thêm listener cho các nav link
    if (navLinks.length > 0) {
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const pageId = link.hash.substring(1);
                showPage(pageId);
                // Cập nhật URL hash (tùy chọn)
                // window.location.hash = pageId;
            });
        });
    }


    // Hiển thị trang mặc định dựa trên hash (nếu có) hoặc trang 'predict'
    const currentHash = window.location.hash.substring(1);
    showPage(currentHash || 'predict');

    // --- Logic Form Dự đoán ---

    /**
     * Xác thực form phía máy khách
     */
    function validateForm() {
        if (!form) return false; // Đảm bảo form tồn tại
        let isValid = true;
        // Ẩn tất cả thông báo lỗi trước
        form.querySelectorAll('.validation-msg').forEach(msg => msg.classList.add('hidden'));

        // Kiểm tra các trường [required]
        form.querySelectorAll('[required]').forEach(input => {
            let fieldValid = true;
            if (input.tagName === 'SELECT' && input.value === '') {
                fieldValid = false;
            } else if (input.type === 'number') {
                const value = parseFloat(input.value);
                const min = parseFloat(input.min);
                if (isNaN(value) || value < min) {
                    fieldValid = false;
                }
            } else if (input.type === 'text' && input.value.trim() === '') {
                fieldValid = false;
            }

            if (!fieldValid) {
                isValid = false;
                // Hiển thị thông báo lỗi tương ứng
                const errorMsg = input.closest('div').querySelector('.validation-msg');
                if (errorMsg) {
                    errorMsg.classList.remove('hidden');
                }
            }
        });

        return isValid;
    }

    /**
     * Xử lý submit form
     */
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            // 1. Xác thực
            if (!validateForm()) {
                showToast('Vui lòng điền đầy đủ và chính xác thông tin.', true);
                return;
            }

            // 2. Hiển thị trạng thái loading
            btnPredict.disabled = true;
            btnPredictText.textContent = 'Đang xử lý...';
            spinner.classList.remove('hidden');
            resultCard.classList.add('hidden'); // Ẩn kết quả cũ

            // 3. Thu thập dữ liệu
            const formData = new FormData(form);
            const payload = {
                gender: formData.get('gender'),
                age: parseFloat(formData.get('age')),
                hypertension: document.getElementById('hypertension').checked ? 1 : 0,
                heart_disease: document.getElementById('heart_disease').checked ? 1 : 0,
                ever_married: formData.get('ever_married'),
                work_type: formData.get('work_type'),
                Residence_type: formData.get('Residence_type'),
                avg_glucose_level: parseFloat(formData.get('avg_glucose_level')),
                bmi: parseFloat(formData.get('bmi')),
                smoking_status: formData.get('smoking_status'),
            };

            // Lưu request để copy
            jsonToCopy = { request: payload };

            // 4. GỌI API (Mô phỏng bằng setTimeout)
            // Thay thế bằng fetch thật:
            // fetch('/predict', {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify(payload)
            // })
            // .then(response => {
            //     if (!response.ok) throw new Error('Network response was not ok');
            //     return response.json();
            // })
            // .then(data => { ... })
            // .catch(error => { ... })
            // .finally(() => { ... });
            
            console.log('Sending payload:', payload);

            setTimeout(() => {
                try {
                    // 5. Mô phỏng phản hồi
                    const probability = Math.random(); // Ngẫu nhiên 0.0 - 1.0
                    let risk_level, badgeClass;

                    // Giả sử ngưỡng: < 0.3 = Thấp, 0.3-0.7 = TB, > 0.7 = Cao
                    if (probability < 0.3) {
                        risk_level = 'Low';
                        badgeClass = 'bg-green-100 text-green-800';
                    } else if (probability < 0.7) {
                        risk_level = 'Medium';
                        badgeClass = 'bg-yellow-100 text-yellow-800';
                    } else {
                        risk_level = 'High';
                        badgeClass = 'bg-red-100 text-red-800';
                    }

                    const mockResponse = {
                        prediction: probability > 0.5 ? 1 : 0, // Giả sử ngưỡng 0.5
                        probability: probability,
                        risk_level: risk_level,
                        badge_class: badgeClass,
                        top_factors: [
                            { feature: 'Tuổi', value: payload.age, importance: 0.45 },
                            { feature: 'Mức glucose', value: payload.avg_glucose_level, importance: 0.25 },
                            { feature: 'Chỉ số BMI', value: payload.bmi, importance: 0.15 }
                        ]
                    };
                    
                    // Lưu response để copy
                    jsonToCopy.response = mockResponse;

                    // 6. Hiển thị kết quả
                    displayResults(mockResponse);
                    showToast('Dự đoán thành công!', false);

                    // 7. (Tùy chọn) Thêm vào lịch sử
                    const historyEntry = {
                        ...payload,
                        ...mockResponse,
                        timestamp: new Date()
                    };
                    predictionHistory.unshift(historyEntry); // Thêm vào đầu
                    renderHistoryTable(); // Cập nhật bảng

                } catch (error) {
                    console.error('Error processing prediction:', error);
                    showToast('Đã xảy ra lỗi khi xử lý kết quả.', true);
                } finally {
                    // 8. Reset trạng thái loading
                    btnPredict.disabled = false;
                    btnPredictText.textContent = 'Dự đoán';
                    spinner.classList.add('hidden');
                }
            }, 1500); // Giả lập 1.5 giây chờ mạng
        });
    }


    /**
     * Hiển thị kết quả trên card
     */
    function displayResults(data) {
        if (!riskBadge || !riskProbability || !topFactorsList || !resultCard) return;
        
        // Cập nhật badge
        riskBadge.textContent = data.risk_level;
        riskBadge.className = 'ml-2 inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium ' + data.badge_class;
        
        // Cập nhật xác suất
        riskProbability.textContent = (data.probability * 100).toFixed(2) + '%';

        // Cập nhật top factors
        topFactorsList.innerHTML = ''; // Xóa cũ
        if (data.top_factors && data.top_factors.length > 0) {
            data.top_factors.forEach(factor => {
                const li = document.createElement('li');
                li.textContent = `${factor.feature} (Giá trị: ${factor.value}, Ảnh hưởng: ${(factor.importance * 100).toFixed(0)}%)`;
                topFactorsList.appendChild(li);
            });
        } else {
            topFactorsList.innerHTML = '<li>Không có thông tin về yếu tố ảnh hưởng.</li>';
        }

        // Hiển thị card
        resultCard.classList.remove('hidden');
        // Cuộn xuống xem kết quả
        resultCard.scrollIntoView({ behavior: 'smooth' });
    }

    /**
     * Điền dữ liệu mẫu
     */
    if (btnDemo) {
        btnDemo.addEventListener('click', () => {
            if (!form) return;
            form.reset(); // Xóa form trước
            document.getElementById('gender').value = 'Male';
            document.getElementById('age').value = '67';
            document.getElementById('hypertension').checked = false;
            document.getElementById('heart_disease').checked = true;
            document.getElementById('ever_married').value = 'Yes';
            document.getElementById('work_type').value = 'Private';
            document.getElementById('Residence_type').value = 'Urban';
            document.getElementById('avg_glucose_level').value = '228.69';
            document.getElementById('bmi').value = '36.6';
            document.getElementById('smoking_status').value = 'formerly_smoked';
            
            if (resultCard) resultCard.classList.add('hidden'); // Ẩn kết quả cũ
            form.querySelectorAll('.validation-msg').forEach(msg => msg.classList.add('hidden'));
            showToast('Đã điền dữ liệu mẫu.', false);
        });
    }


    /**
     * Reset form
     */
    if (btnReset) {
        btnReset.addEventListener('click', () => {
            if (resultCard) resultCard.classList.add('hidden');
            if (form) form.querySelectorAll('.validation-msg').forEach(msg => msg.classList.add('hidden'));
        });
    }


    /**
     * Sao chép JSON
     */
    if (btnCopyJson) {
        btnCopyJson.addEventListener('click', () => {
            if (!jsonToCopy || !copyJsonArea) return;

            const jsonString = JSON.stringify(jsonToCopy, null, 2);
            copyJsonArea.value = jsonString;
            copyJsonArea.select();
            try {
                document.execCommand('copy');
                showToast('Đã sao chép JSON vào clipboard!', false);
            } catch (err) {
                console.error('Không thể sao chép JSON:', err);
                showToast('Lỗi khi sao chép. Vui lòng thử lại.', true);
            }
        });
    }



    // --- Logic Trang Lịch sử ---
    
    /**
     * Hiển thị bảng lịch sử
     */
    function renderHistoryTable() {
        if (!historyTableBody) return; // Không làm gì nếu không ở trang lịch sử
        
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

    
    // Render bảng lịch sử lần đầu (nếu có)
    renderHistoryTable();


    // --- Logic Trang Cấu hình (Settings) ---
    const thresholdSlider = document.getElementById('threshold-slider');
    const thresholdNumber = document.getElementById('threshold-number');
    
    if (thresholdSlider && thresholdNumber) {
        thresholdSlider.addEventListener('input', (e) => {
            thresholdNumber.value = e.target.value;
        });
        thresholdNumber.addEventListener('input', (e) => {
            thresholdSlider.value = e.target.value;
        });
    }

    
    // --- Tiện ích Toàn cục (Global Utilities) ---

    /**
     * Hiển thị thông báo (toast)
     * @param {string} message - Nội dung thông báo
     * @param {boolean} isError - Là lỗi (true) hay thành công (false)
     */
    function showToast(message, isError = false) {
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

});

