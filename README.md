# 跨境支付系统 - 完整项目

基于 Stripe 支付框架设计的跨境支付系统，包含前后端完整实现。

## 项目结构

```
cross-border-payment/
├── full-project/
│   ├── frontend/              # 前端项目
│   │   ├── index.html         # 收银台页面
│   │   └── src/
│   │       ├── assets/        # 静态资源
│   │       │   └── style.css  # 样式文件
│   │       ├── api/           # API 封装
│   │       │   └── payment.js # 支付 API
│   │       └── main.js        # 主逻辑
│   │
│   ├── backend/               # 后端项目
│   │   ├── package.json       # 依赖配置
│   │   ├── .env.example       # 环境变量示例
│   │   └── src/
│   │       ├── server.js      # 服务器入口
│   │       ├── routes/        # 路由
│   │       │   ├── payment.js # 支付路由
│   │       │   └── order.js   # 订单路由
│   │       └── services/      # 业务逻辑
│   │           └── payment.js # 支付服务
│   │
│   └── docs/                  # 文档
│
├── cashier-demo.html          # 独立收银台 Demo
└── HelloWorld.java            # Java 示例

```

## 快速开始

### 前端（无需后端即可预览）

1. 直接用浏览器打开 `frontend/index.html`
2. 或使用本地服务器：
```bash
cd frontend
python3 -m http.server 8080
# 访问 http://localhost:8080
```

### 后端

1. 安装依赖：
```bash
cd backend
npm install
```

2. 配置环境变量：
```bash
cp .env.example .env
# 编辑 .env 文件配置密钥
```

3. 启动服务：
```bash
npm start
# 或开发模式：npm run dev
```

## API 文档

### 支付接口

#### 创建支付
```
POST /api/payments/create
Content-Type: application/json

{
  "orderNo": "20260308001",
  "amount": 199.00,
  "currency": "CNY",
  "paymentMethod": "alipay",
  "description": "订单描述"
}

Response:
{
  "success": true,
  "orderId": "uuid",
  "qrCode": "https://...",
  "status": "PENDING"
}
```

#### 查询支付状态
```
GET /api/payments/:orderId/status

Response:
{
  "success": true,
  "status": "SUCCESS|PENDING|FAILED|TIMEOUT",
  "amount": 199.00,
  "paidAt": "2026-03-08T14:00:00Z"
}
```

#### 取消支付
```
POST /api/payments/:orderId/cancel

Response:
{
  "success": true,
  "message": "支付已取消"
}
```

### 订单接口

#### 创建订单
```
POST /api/orders/create

{
  "orderNo": "20260308001",
  "amount": 199.00,
  "items": [...],
  "customerId": "user123"
}
```

#### 查询订单
```
GET /api/orders/:orderId
```

## 支付方式

已支持的支付方式：
- ✅ 支付宝（Alipay）
- ✅ 微信支付（WeChat Pay）
- ✅ 云闪付（UnionPay）
- ✅ 银行卡支付（Bank Card）

## 支付流程

```
1. 用户选择支付方式
   ↓
2. 创建支付订单
   ↓
3. 显示二维码或跳转支付页
   ↓
4. 用户完成支付
   ↓
5. 轮询支付结果
   ↓
6. 显示支付成功/失败
```

## 技术栈

**前端：**
- 原生 HTML/CSS/JavaScript
- QRCode.js（二维码生成）
- 无需构建工具

**后端：**
- Node.js + Express
- 内存存储（可替换为数据库）
- 支持 Stripe/支付宝/微信支付

## 生产环境部署

### 数据库（替换内存存储）
```javascript
// 使用 PostgreSQL
const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// 创建支付表
CREATE TABLE payments (
  id UUID PRIMARY KEY,
  order_no VARCHAR(50) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'CNY',
  payment_method VARCHAR(20) NOT NULL,
  status VARCHAR(20) DEFAULT 'PENDING',
  created_at TIMESTAMP DEFAULT NOW(),
  paid_at TIMESTAMP,
  expires_at TIMESTAMP
);
```

### 接入真实支付

**Stripe:**
```javascript
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const paymentIntent = await stripe.paymentIntents.create({
  amount: amount * 100, // 单位为分
  currency: 'usd',
  payment_method_types: ['card'],
});
```

**支付宝:**
```javascript
const alipay = require('alipay-sdk');

const result = await alipay.exec('alipay.trade.page.pay', {
  out_trade_no: orderNo,
  total_amount: amount,
  subject: description,
});
```

## 安全建议

1. **HTTPS**: 生产环境必须使用 HTTPS
2. **签名验证**: 验证支付回调签名
3. **幂等性**: 使用 idempotency key 防止重复支付
4. **金额校验**: 后端重新计算金额，不信任前端
5. **日志审计**: 记录所有支付操作
6. **速率限制**: 防止刷单攻击

## 测试

```bash
# 创建测试订单
curl -X POST http://localhost:3000/api/payments/create \
  -H "Content-Type: application/json" \
  -d '{"orderNo":"TEST001","amount":1.00,"paymentMethod":"alipay"}'

# 查询状态
curl http://localhost:3000/api/payments/:orderId/status
```

## 许可证

MIT
