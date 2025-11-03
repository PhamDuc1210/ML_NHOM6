document.addEventListener('DOMContentLoaded', () => {

    // --- DOM Elements (Trang Cấu hình) ---
    const thresholdSlider = document.getElementById('threshold-slider');
    const thresholdNumber = document.getElementById('threshold-number');
    
    if (thresholdSlider && thresholdNumber) {
        thresholdSlider.addEventListener('input', (e) => {
            thresholdNumber.value = e.target.value;
        });
        thresholdNumber.addEventListener('input', (e) => {
            // Đảm bảo giá trị nằm trong khoảng min/max của slider
            let value = parseFloat(e.target.value);
            if (value < 0) value = 0;
            if (value > 1) value = 1;
            thresholdSlider.value = value;
        });
    }

});
