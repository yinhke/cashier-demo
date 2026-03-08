/**
 * 支付 API 封装
 */

const API_BASE_URL = 'http://localhost:3000/api';

/**
 * 创建支付订单
 * @param {Object} orderData - 订单数据
 * @returns {Promise} 支付响应
 */
async function createPayment(orderData) {
    const response = await fetch(`${API_BASE_URL}/payments/create`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
    });
    
    if (!response.ok) {
        throw new Error('创建支付失败');
    }
    
    return await response.json();
}

/**
 * 查询支付状态
 * @param {string} orderId - 订单 ID
 * @returns {Promise} 支付状态
 */
async function queryPaymentStatus(orderId) {
    const response = await fetch(`${API_BASE_URL}/payments/${orderId}/status`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
    });
    
    if (!response.ok) {
        throw new Error('查询支付状态失败');
    }
    
    return await response.json();
}

/**
 * 取消支付
 * @param {string} orderId - 订单 ID
 * @returns {Promise} 取消结果
 */
async function cancelPayment(orderId) {
    const response = await fetch(`${API_BASE_URL}/payments/${orderId}/cancel`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
    });
    
    if (!response.ok) {
        throw new Error('取消支付失败');
    }
    
    return await response.json();
}

/**
 * 轮询支付结果
 * @param {string} orderId - 订单 ID
 * @param {Function} callback - 回调函数
 * @param {number} interval - 轮询间隔 (ms)
 * @param {number} timeout - 超时时间 (ms)
 */
function pollPaymentResult(orderId, callback, interval = 2000, timeout = 900000) {
    const startTime = Date.now();
    
    const timer = setInterval(async () => {
        try {
            const result = await queryPaymentStatus(orderId);
            
            if (result.status === 'SUCCESS' || result.status === 'FAILED') {
                clearInterval(timer);
                callback(result);
            }
            
            // 超时检查
            if (Date.now() - startTime > timeout) {
                clearInterval(timer);
                callback({ status: 'TIMEOUT', message: '支付超时' });
            }
        } catch (error) {
            console.error('轮询支付状态失败:', error);
        }
    }, interval);
    
    return () => clearInterval(timer);
}

// 导出 API 函数
window.PaymentAPI = {
    createPayment,
    queryPaymentStatus,
    cancelPayment,
    pollPaymentResult,
};
