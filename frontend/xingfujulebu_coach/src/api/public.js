/*
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-05-19 17:45:16
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-29 13:43:33
 * @FilePath: /xingfujulebu_coach/src/api/public.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import request from '@/utils/request'

// 授权登录
export const silenceAuth = (data) => {
  return request.post('/api/wxlogin', data, {
    noAuth: true
  })
}

// 微信授权登录
export const wechatLogin = (data) => {
  return request.post('/api/master/wxauth', data, {
    noAuth: true
  })
}

// 发验证码
export const sendSms = (params) => {
  return request.get('/api/sendsms', params, {
    noAuth: true
  }
  )
}

// 短信验证码登录
export const smsLogin = (data) => {
  return request.post('/api/master/smslogin', data, {
    noAuth: true
  })
}

// 获取协议
export const getAgreement = (params) => {
  return request.get('/api/getConfiguration', params, {
    noAuth: true
  })
}

// 个人中心
export const getUserinfo = () => {
  return request.get('/api/master/user/information', {
    noAuth: true
  })
}

// 幸福豆明细
export const getMyBeanDetail = (params) => {
  return request.get('/api/user/walletlog', params)
}

// 服务列表
export const getServiceList = (params) => {
  return request.get('/api/master/service/list', params)
}

// 服务详情
export const getServiceDetail = (id) => {
  return request.get(`/api/master/service/detail/${id}`)
}

// 提交回复咨询内容
export const submitServiceReply = (id, data) => {
  console.log(id, data)
  return request.post(`/api/master/service/detail/${id}`, data)
}


// 我发起的活动列表
export const getMyActivityList = (params) => {
  return request.get('/api/master/list', params)
}

// 添加活动
export const addActivity = (data) => {
  return request.post('/api/master/activity', data)
}

// 活动详情
export const getActivityDetail = (id) => {
  return request.get(`/api/master/activity/${id}`)
}

// 夫妻资料编辑
export const editCoupleInfo = (data) => {
  return request.post('/api/master/user/information', data)
}

// 陪跑标准
export const getRunStandard = (data) => {
  return request.post('/api/master/nonstriker/standard', data)
}

// 导师陪跑时间
export const getCoachRunTime = (userId) => {
  return request.get(`/api/nonstriker/standard/${userId}`)
}

// 消息通知列表
export const getMessageList = (params) => {
  return request.get('/api/notice/list', params)
}

// 服务时间列表
export const getServiceTimeList = (params) => {
  return request.get('/api/master/user/service/time', params)
}

// 重置服务时间
export const resetServiceTime = (data) => {
  return request.post('/api/master/user/service/reset', data)
}

// 服务时间设置
export const setServiceTime = (data) => {
  return request.post('/api/master/user/service', data)
}

// 通知消息详情
export const getNoticeDetail = (id) => {
  return request.get(`/api/notice/detail/${id}`)
}