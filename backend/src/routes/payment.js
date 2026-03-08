/**
 * 支付路由
 */

const express = require('express');
const router = express.Router();
const PaymentService = require('../services/payment');

/**
 * 创建支付
 * POST /api/payments/create
 */
router.post('/create', async (req, res) => {
    try {
        const { orderNo, amount, currency, paymentMethod, description } = req.body;
        
        // 参数验证
        if (!orderNo || !amount || !paymentMethod) {
            return res.status(400).json({
                error: '缺少必要参数',
                required: ['orderNo', 'amount', 'paymentMethod'],
            });
        }
        
        // 创建支付
        const payment = await PaymentService.createPayment({
            orderNo,
            amount,
            currency: currency || 'CNY',
            paymentMethod,
            description,
        });
        
        res.json({
            success: true,
            orderId: payment.id,
            qrCode: payment.qrCode,
            payUrl: payment.payUrl,
            status: payment.status,
        });
    } catch (error) {
        console.error('创建支付失败:', error);
        res.status(500).json({
            success: false,
            error: error.message || '创建支付失败',
        });
    }
});

/**
 * 查询支付状态
 * GET /api/payments/:orderId/status
 */
router.get('/:orderId/status', async (req, res) => {
    try {
        const { orderId } = req.params;
        const status = await PaymentService.queryStatus(orderId);
        
        res.json({
            success: true,
            orderId,
            ...status,
        });
    } catch (error) {
        console.error('查询支付状态失败:', error);
        res.status(404).json({
            success: false,
            error: '订单不存在',
        });
    }
});

/**
 * 取消支付
 * POST /api/payments/:orderId/cancel
 */
router.post('/:orderId/cancel', async (req, res) => {
    try {
        const { orderId } = req.params;
        await PaymentService.cancelPayment(orderId);
        
        res.json({
            success: true,
            message: '支付已取消',
        });
    } catch (error) {
        console.error('取消支付失败:', error);
        res.status(400).json({
            success: false,
            error: error.message || '取消支付失败',
        });
    }
});

/**
 * 支付回调（Webhook）
 * POST /api/payments/callback
 */
router.post('/callback', async (req, res) => {
    try {
        const { orderId, status, transactionId } = req.body;
        
        // 更新支付状态
        await PaymentService.handleCallback({
            orderId,
            status,
            transactionId,
        });
        
        res.json({ success: true });
    } catch (error) {
        console.error('支付回调处理失败:', error);
        res.status(500).json({
            success: false,
            error: '回调处理失败',
        });
    }
});

module.exports = router;
