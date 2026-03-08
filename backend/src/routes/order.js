/**
 * 订单路由
 */

const express = require('express');
const router = express.Router();

// 内存存储订单（生产环境应使用数据库）
const orders = new Map();

/**
 * 创建订单
 * POST /api/orders/create
 */
router.post('/create', (req, res) => {
    try {
        const { orderNo, amount, currency, items, customerId } = req.body;
        
        if (!orderNo || !amount) {
            return res.status(400).json({
                error: '缺少必要参数',
                required: ['orderNo', 'amount'],
            });
        }
        
        const order = {
            id: orderNo,
            amount,
            currency: currency || 'CNY',
            items: items || [],
            customerId,
            status: 'CREATED',
            createdAt: new Date(),
        };
        
        orders.set(orderNo, order);
        
        res.json({
            success: true,
            order: order,
        });
    } catch (error) {
        console.error('创建订单失败:', error);
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
});

/**
 * 查询订单
 * GET /api/orders/:orderId
 */
router.get('/:orderId', (req, res) => {
    try {
        const { orderId } = req.params;
        const order = orders.get(orderId);
        
        if (!order) {
            return res.status(404).json({
                success: false,
                error: '订单不存在',
            });
        }
        
        res.json({
            success: true,
            order: order,
        });
    } catch (error) {
        console.error('查询订单失败:', error);
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
});

module.exports = router;
