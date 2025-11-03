document.addEventListener('DOMContentLoaded', () => {

    // --- DOM Elements (Trang Dự đoán) ---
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

    let jsonToCopy = {}; // Lưu trữ request/response để copy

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
            // Thay thế bằng fetch thật
            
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

                    // 7. Thêm vào lịch sử (sử dụng common.js)
                    const historyEntry = {
                        ...payload,
                        ...mockResponse,
                        timestamp: new Date()
                    };
                    addHistoryEntry(historyEntry); // <-- SỬ DỤNG HÀM TỪ COMMON.JS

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

});
