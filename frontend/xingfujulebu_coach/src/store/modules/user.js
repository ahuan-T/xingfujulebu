/*
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-02-28 11:42:48
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-17 14:01:14
 * @FilePath: /xingfujulebu_app/store/modules/user.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { defineStore } from 'pinia'
import { LOGIN_STATUS, USER_INFO, UID, LOCATION_INFO } from '../../config/cache';
import Cache from '../../utils/cache';
import { getUserinfo } from '@/api/public';
import im from '@/libs/im.js';

export const useUserStore = defineStore('user', {
  state: () => ({
    token: Cache.get(LOGIN_STATUS) || false, // 登录状态
    userInfo: Cache.get(USER_INFO) || {}, // 用户信息
    uid: Cache.get(UID) || 0, // 用户ID
    locationInfo: Cache.get(LOCATION_INFO) || '', // 定位信息
    openHome: false, // 是否打开首页
  }),
  
  getters: {
    isLogin: (state) => !!state.token,
  },
  
  actions: {
    UPDATE_USERINFO(userInfo) {
      this.userInfo = userInfo
      Cache.set(USER_INFO, userInfo);
    },

    UPDATE_LOCATION_INFO(locationInfo) {
      // 确保 this.locationInfo 是对象
      const oldInfo = typeof this.locationInfo === 'object' && this.locationInfo !== null ? this.locationInfo : {};
      this.locationInfo = { ...oldInfo, ...locationInfo };
      Cache.set(LOCATION_INFO, this.locationInfo);
    },
    
    SET_UID(uid) {
      this.uid = uid
      Cache.set(UID, uid);
    },
    
    LOGIN(token) { 
      this.token = token
      Cache.set(LOGIN_STATUS, token);
    },

    LOGOUT() {
      this.token = undefined
      this.uid = undefined
      this.userInfo = undefined
      // 登出IM
      im.logout();
      // 清除缓存
      Cache.clear(LOGIN_STATUS);
      Cache.clear(USER_INFO);
      Cache.clear(UID);
    },
    
    OPEN_HOME() {
      this.openHome = true
    },
    
    CLOSE_HOME() {
      this.openHome = false
    },
    
    USERINFO(force) {
      if (force || !this.userInfo == null) {
        return Promise.resolve(this.userInfo);
      } else {
        return new Promise((resolve, reject) => {
          getUserinfo().then(res => {
            if (res.code == 0) {
              this.UPDATE_USERINFO(res.data.res)
              this.SET_UID(res.data.id)
              Cache.set(USER_INFO, res.data.res);
              Cache.set(UID, res.data.id);
              resolve(res.data)
            }
          })
        })
      }
    }
  },
  
  persist: {
    enabled: true,
    strategies: [
      {
        key: 'user_store',
        storage: {
          setItem: uni.setStorageSync,
          getItem: uni.getStorageSync,
          removeItem: uni.removeStorageSync
        }
      }
    ]
  }
}) 