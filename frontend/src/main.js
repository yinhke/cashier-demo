/**
 * 收银台主逻辑
 */

// 全局状态
let selectedPaymentMethod = 'alipay';
let currentOrderId = null;
let pollTimer = null;

/**
 * 选择支付方式
 * @param {HTMLElement} element - 点击的元素
 * @param {string} method - 支付方式
 */
function selectPayment(element, method) {
    // 移除所有选中状态
    document.querySelectorAll('.payment-item').forEach(item => {
        item.classList.remove('selected');
    });
    
    // 添加选中状态
    element.classList.add('selected');
    selectedPaymentMethod = method;
    
    console.log('选择支付方式:', method);
}

/**
 * 处理支付
 */
async function processPayment() {
    const amount = document.getElementById('payAmount').textContent;
    const orderNo = document.getElementById('orderNo').textContent;
    
    // 禁用按钮
    const btn = document.querySelector('.pay-button');
    btn.disabled = true;
    btn.innerHTML = '<span class="loading"></span> 处理中...';
    
    try {
        // 创建支付订单
        const orderData = {
            orderNo: orderNo,
            amount: parseFloat(amount),
            currency: 'CNY',
            paymentMethod: selectedPaymentMethod,
            description: '跨境支付订单',
        };
        
        // 调用支付 API（如果后端可用）
        try {
            const result = await PaymentAPI.createPayment(orderData);
            currentOrderId = result.orderId;
            
            // 根据支付方式显示不同界面
            if (selectedPaymentMethod === 'wechat' || selectedPaymentMethod === 'alipay') {
                showQrCode(result.qrCode);
            } else {
                // 银行卡等直接跳转
                window.location.href = result.payUrl;
            }
        } catch (apiError) {
            // 如果后端不可用，使用模拟流程
            console.log('后端不可用，使用模拟流程');
            await simulatePayment();
        }
    } catch (error) {
        console.error('支付处理失败:', error);
        alert('支付失败，请重试');
        resetButton();
    }
}

/**
 * 模拟支付流程（演示用）
 */
async function simulatePayment() {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // 根据支付方式显示不同界面
    if (selectedPaymentMethod === 'wechat' || selectedPaymentMethod === 'alipay') {
        // 显示二维码
        const mockQrData = `https://example.com/pay?order=${document.getElementById('orderNo').textContent}`;
        showQrCode(mockQrData);
    } else {
        // 直接显示成功
        showSuccess();
    }
    
    resetButton();
}

/**
 * 显示二维码
 * @param {string} qrData - 二维码数据
 */
function showQrCode(qrData) {
    // 清空二维码容器
    document.getElementById('qrcode').innerHTML = '';
    
    // 生成二维码
    new QRCode(document.getElementById('qrcode'), {
        text: qrData,
        width: 180,
        height: 180,
        colorDark: '#000000',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.H,
    });
    
    // 更新支付方式文本
    const methodNames = {
        'alipay': '支付宝',
        'wechat': '微信',
        'unionpay': '云闪付',
    };
    document.getElementById('qrMethod').textContent = methodNames[selectedPaymentMethod] || '扫码';
    
    // 显示弹窗
    document.getElementById('qrModal').classList.add('show');
    
    // 启动倒计时
    startTimer(15 * 60); // 15 分钟
    
    // 开始轮询支付结果（如果有订单 ID）
    if (currentOrderId) {
        pollTimer = PaymentAPI.pollPaymentResult(currentOrderId, handlePaymentResult);
    }
}

/**
 * 关闭二维码弹窗
 */
function closeQrModal() {
    document.getElementById('qrModal').classList.remove('show');
    
    // 停止轮询
    if (pollTimer) {
        pollTimer();
        pollTimer = null;
    }
    
    // 取消订单
    if (currentOrderId) {
        PaymentAPI.cancelPayment(currentOrderId);
    }
    
    resetButton();
}

/**
 * 显示支付成功
 */
function showSuccess() {
    document.getElementById('successModal').classList.add('show');
}

/**
 * 关闭成功弹窗
 */
function closeModal() {
    document.getElementById('successModal').classList.remove('show');
}

/**
 * 重置按钮状态
 */
function resetButton() {
    const btn = document.querySelector('.pay-button');
    btn.disabled = false;
    btn.innerHTML = `立即支付 ¥<span id="btnAmount">${document.getElementById('payAmount').textContent}</span>`;
}

/**
 * 处理支付结果
 * @param {Object} result - 支付结果
 */
function handlePaymentResult(result) {
    if (result.status === 'SUCCESS') {
        closeQrModal();
        showSuccess();
    } else if (result.status === 'FAILED') {
        closeQrModal();
        alert('支付失败：' + (result.message || '请重试'));
        resetButton();
    }
}

/**
 * 启动倒计时
 * @param {number} seconds - 总秒数
 */
function startTimer(seconds) {
    let remaining = seconds;
    
    const updateTimer = () => {
        const minutes = Math.floor(remaining / 60);
        const secs = remaining % 60;
        const timeStr = `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        document.getElementById('timer').textContent = timeStr;
        
        if (remaining <= 0) {
            closeQrModal();
            alert('支付已超时，请重新下单');
            return;
        }
        
        remaining--;
        setTimeout(updateTimer, 1000);
    };
    
    updateTimer();
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    console.log('收银台初始化完成');
    
    // 可以从 URL 参数获取订单信息
    const urlParams = new URLSearchParams(window.location.search);
    const amount = urlParams.get('amount');
    const orderNo = urlParams.get('orderNo');
    
    if (amount) {
        document.getElementById('payAmount').textContent = amount;
        document.getElementById('btnAmount').textContent = amount;
    }
    
    if (orderNo) {
        document.getElementById('orderNo').textContent = orderNo;
    }
});
