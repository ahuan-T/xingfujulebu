/*
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-02-28 16:31:33
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-17 14:01:48
 * @FilePath: /xingfujulebu_app/utils/request.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import appConfig from '../config/app';
import {
  toLogin,
  checkLogin
} from '../libs/login';
import { useUserStore } from '../store/modules/user';

/**
 * 发送请求
 */
function baseRequest(url, method, data, {
  noAuth = false,
  noVerify = false // 是否不验证
}) {
  const store = useUserStore();
  let Url = appConfig.HTTP_REQUEST_URL,
    header = appConfig.HEADER;

  if (!noAuth) {
    //登录过期自动登录
    if (!store.token && !checkLogin()) {
      toLogin();
      return Promise.reject({
        msg: '未登录'
      });
    }
  }
  if (store.token) header[appConfig.TOKENNAME] = 'Bearer ' + store.token;

  return new Promise((reslove, reject) => {
    uni.request({
      url: Url + url,
      method: method || 'GET',
      header: header,
      data: data || {},
      complete: (data) => {
        if (!uni.getStorageSync('SERVER_TYPE')) {
          // #ifdef H5 || APP-PLUS
          uni.setStorageSync('SERVER_TYPE', data.header.server);
          //  #endif
          // #ifdef MP
          uni.setStorageSync('SERVER_TYPE', data.header.Server);
          // #endif
        }
      },
      success: (response) => {
        const res = response.data
        if (noVerify)
          reslove(res);
        else if (res.code == 0)
          reslove(res);
        else if (res.code == 400) {
          uni.showToast({
            title: res.message,
            icon: 'none'
          });
        } else if (res.code == 10005) {
          if (res.message.includes("login")) {
            store.LOGOUT();
            uni.navigateTo({
              url: '/pages/login/login'
            });
          } else {
            uni.showToast({
              title: res.message,
              icon: 'none'
            });
          }
        } else
          reject(res.message || '系统错误');
      },
      fail: (msg) => {
        let data = {
          mag: '请求失败',
          status: 1 //1没网
        }
        // #ifdef APP-PLUS
        reject(data);
        // #endif
        // #ifndef APP-PLUS
        reject('请求失败');
        // #endif
      }
    })
  });
}

const request = {};

['options', 'get', 'post', 'put', 'head', 'delete', 'trace', 'connect'].forEach((method) => {
  request[method] = (api, data, opt) => baseRequest(api, method, data, opt || {})
});

export default request;
