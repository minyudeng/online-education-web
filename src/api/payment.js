import request from '@/utils/request'

/**
 * 创建支付
 * @param {Object} data 支付数据
 * @returns {Promise} 异步请求对象
 */
export function createPayment(data) {
  return request.post('/pay/create', data)
}

/**
 * 获取支付状态
 * @param {string} orderNo 订单号
 * @returns {Promise} 异步请求对象
 */
export function getPaymentStatus(orderNo) {
  return request.get(`/pay/status/${orderNo}`)
} 