/*
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-05-19 17:23:58
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-08-19 17:31:07
 * @FilePath: /xingfujulebu_coach/src/api/index.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import request from '@/utils/request'

// 启动页
export const getLaunchPage = () => {
  return request.get('/api/master/launchPage', {}, {
    noAuth: true
  })
}

// 个人中心
export const getUserinfo = () => {
  return request.get('/api/user/userinfo', {
    noAuth: true
  })
}

// 上传图片
export const uploadImage = (file) => {
  return request.post('/api/uploader', { file })
}

// 活动列表
export const getActivityList = (params) => {
  return request.get('/api/master/activity', params)
}

// 城市、天气
export const getCityWeather = (params) => {
  return request.get('/api/getCity', params, {
    noAuth: true
  })
}

// 地址解析
export const getAddress = (params) => {
  return new Promise((resolve, reject) => {
    uni.request({
      url: '/map-api/ws/geocoder/v1',
      data: params,
      success: (res) => {
        if (res.statusCode === 200 && res.data.status === 0) {
          // 转换为与其他API一致的格式
          resolve({
            code: 0,
            data: res.data,
            message: 'success'
          });
        } else {
          resolve({
            code: -1,
            data: null,
            message: res.data ? res.data.message : '获取地址失败'
          });
        }
      },
      fail: (err) => {
        console.error('地址解析请求失败：', err);
        resolve({
          code: -1,
          data: null,
          message: '网络请求失败'
        });
      }
    });
  });
}

// 活动详情
export const getActivityDetail = (id) => {
  return request.get(`/api/master/activity/${id}`)
}

// 商品列表
export const getGoodsList = (params) => {
  return request.get('/api/shops/goods/list', params)
}

// 商品详情
export const getGoodsDetail = (id) => {
  return request.get(`/api/shops/goods/${id}`)
}

// 下单
export const createOrder = (data) => {
  return request.post('/api/shops/create_order', data)
}

// 默认地址
export const getDefaultAddress = () => {
  return request.get('/api/user/address/default')
}

// 变更默认地址
export const changeDefaultAddress = (id) => {
  return request.get(`/api/user/address/default/${id}`)
}

// 删除地址
export const deleteAddress = (id) => {
  return request.delete(`/api/user/address/${id}`)
}

// 地址列表
export const getAddressList = (params) => {
  return request.get('/api/user/address', params, {
    noAuth: true
  })
}

// 修改地址
export const updateAddress = (data) => {
  return request.put(`/api/user/address/${data.id}`, data)
}

// 添加地址
export const addAddress = (data) => {
  return request.post('/api/user/address', data)
}

// 订单列表
export const getOrderList = (params) => {
  return request.get('/api/shops/order/list', params)
}

// 订单详情
export const getOrderDetail = (id) => {
  return request.get(`/api/shops/order/${id}`)
}

// 邀请海报
export const getInvitePoster = () => {
  return request.get('/api/invite/poster')
}

// IM userSig获取
export const getIMUserSig = () => {
  return request.get('/api/tencent/usersig')
}

// 群列表
export const getGroupList = (params) => {
  return request.get('/api/tencent/group', params)
}

// 创建群
export const createGroup = (data) => {
  return request.post('/api/tencent/group', data)
}

// 报名合伙人用户列表
export const getPartnerUserList = (params) => {
  return request.get('/api/tencent/groupUser', params)
}

// 解散群
export const deleteGroup = (data) => {
  return request.post('/api/tencent/disband', data)
}

// IM导入单个用户
export const importUser = (data) => {
  return request.post('/api/tencent/import',data)
}

// 修改群名称
export const updateGroupName = (data) => {
  return request.post('/api/tencent/update', data)
}

// 邀请记录
export const getInviteRecord = () => {
  return request.get('/api/invite/record')
}

// 添加群成员通知
export const addGroupMember = (data) => {
  return request.post('/api/tencent/join', data)
}

// 获取下载模版
export const getDownloadTemplate = () => {
  return request.get('/api/getConfiguration?label=reportTemplate')
}