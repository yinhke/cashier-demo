/**
 * 支付服务
 */

const { v4: uuidv4 } = require('uuid');

// 内存存储（生产环境应使用数据库）
const payments = new Map();

/**
 * 创建支付
 * @param {Object} params - 支付参数
 * @returns {Object} 支付信息
 */
async function createPayment(params) {
    const { orderNo, amount, currency, paymentMethod, description } = params;
    
    const paymentId = uuidv4();
    const payment = {
        id: paymentId,
        orderNo,
        amount,
        currency,
        paymentMethod,
        description,
        status: 'PENDING',
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 分钟后过期
    };
    
    // 根据支付方式生成不同的支付信息
    if (paymentMethod === 'alipay' || paymentMethod === 'wechat') {
        // 生成二维码数据
        payment.qrCode = `https://example.com/pay?order=${orderNo}&method=${paymentMethod}`;
    } else if (paymentMethod === 'bank' || paymentMethod === 'unionpay') {
        // 生成支付链接
        payment.payUrl = `https://example.com/gateway?order=${orderNo}`;
    }
    
    // 存储支付信息
    payments.set(paymentId, payment);
    
    console.log('创建支付:', payment);
    return payment;
}

/**
 * 查询支付状态
 * @param {string} orderId - 订单 ID
 * @returns {Object} 支付状态
 */
async function queryStatus(orderId) {
    const payment = payments.get(orderId);
    
    if (!payment) {
        throw new Error('订单不存在');
    }
    
    // 检查是否过期
    if (payment.status === 'PENDING' && new Date() > payment.expiresAt) {
        payment.status = 'TIMEOUT';
        payments.set(orderId, payment);
    }
    
    return {
        status: payment.status,
        amount: payment.amount,
        currency: payment.currency,
        createdAt: payment.createdAt,
        paidAt: payment.paidAt,
    };
}

/**
 * 取消支付
 * @param {string} orderId - 订单 ID
 */
async function cancelPayment(orderId) {
    const payment = payments.get(orderId);
    
    if (!payment) {
        throw new Error('订单不存在');
    }
    
    if (payment.status === 'SUCCESS') {
        throw new Error('已支付的订单不能取消');
    }
    
    payment.status = 'CANCELLED';
    payments.set(orderId, payment);
    
    console.log('取消支付:', orderId);
}

/**
 * 处理支付回调
 * @param {Object} params - 回调参数
 */
async function handleCallback(params) {
    const { orderId, status, transactionId } = params;
    
    const payment = payments.get(orderId);
    
    if (!payment) {
        throw new Error('订单不存在');
    }
    
    if (status === 'SUCCESS') {
        payment.status = 'SUCCESS';
        payment.paidAt = new Date();
        payment.transactionId = transactionId;
    } else if (status === 'FAILED') {
        payment.status = 'FAILED';
    }
    
    payments.set(orderId, payment);
    
    console.log('支付回调:', payment);
}

/**
 * 模拟支付成功（测试用）
 * @param {string} orderId - 订单 ID
 */
async function simulateSuccess(orderId) {
    const payment = payments.get(orderId);
    
    if (!payment) {
        throw new Error('订单不存在');
    }
    
    payment.status = 'SUCCESS';
    payment.paidAt = new Date();
    payment.transactionId = 'SIM_' + uuidv4();
    
    payments.set(orderId, payment);
    
    return payment;
}

module.exports = {
    createPayment,
    queryStatus,
    cancelPayment,
    handleCallback,
    simulateSuccess,
    // 导出内存数据（测试用）
    _payments: payments,
};
