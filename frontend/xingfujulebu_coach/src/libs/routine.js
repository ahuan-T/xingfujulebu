/*
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-27 10:33:51
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-06-12 17:34:31
 * @FilePath: /xingfujulebu_app/src/libs/routine.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { checkLogin } from './login';

import Cache from '../utils/cache';
import { LOGIN_STATUS, USER_INFO, UID, EXPIRES_TIME, STATE_R_KEY } from '../config/cache';

class Routine {
  constructor() {}

  // 获取用户授权码
  async getUserCode() {
    let isAuth = await this.isAuth(),code = '';
    if(isAuth) code = await this.getCode();
    return code;
  }

  // 获取用户信息
  getUserInfo() {
    let that = this;
    return new Promise((resolve, reject) => {
      this.getUserCode().then(code => {
        uni.getUserInfo({
          lang: 'zh_CN',
          success(user) {
            if (code) user.code = code;
            resolve({
              userInfo: user,
              islogin: false
            });
          },
          fail(res) {
            reject(res);
          }
        });
      }).catch(err => {
        reject(err);
      });
    });
  }

  // 新版小程序获取用户信息 2021 4.13微信小程序开始正式启用
  getUserProfile(code) {
    return new Promise((resolve, reject) => {
      uni.getUserProfile({
        lang: 'zh_CN',
        desc: '用于完善会员资料',
        success(user) {
          if (code) user.code = code;
          resolve({
            userInfo: user,
            islogin: false
          });
        },
        fail(res) {
          reject(res);
        }
      });
    });
  }

  // 获取用户信息
  authorize() {
    return new Promise((resolve, reject) => {
      if (checkLogin()) {
        resolve({
          userInfo: Cache.get(USER_INFO,true),
          islogin: true
        });
      } else {
        uni.authorize({
          scope: 'scope.userInfo',
          success() {
            resolve({
              islogin: false
            });
          },
          fail(res) {
            reject(res);
          }
        });
      }
    });
  }

  // 获取用户授权码
  async getCode() {
    try {
      let provider = await this.getProvider();
      return new Promise((resolve, reject) => {
        uni.login({
          provider: provider,
          onlyAuthorize: true,
          success(res) {
            if (res.code) Cache.set(STATE_R_KEY, res.code, 10800);
            resolve(res.code);
          },
          fail(res) {
            reject(res);
          }
        });
      });
    } catch (error) {
      return Promise.reject(error);
    }
  }

  // 获取服务供应商
  getProvider() {
    return new Promise((resolve, reject) => {
      uni.getProvider({
        service: 'oauth',
        success(res) {
          if(res.provider.includes('weixin')) {
            resolve('weixin');
          } else {
            resolve(res.provider);
          }
        },
        fail(res) {
          reject(false);
        }
      });
    });
  }

  // 是否授权
  isAuth() {
    return new Promise((resolve, reject) => {
      uni.getSetting({
        success(res) {
          if(!res.authSetting['scope.userInfo']) {
            resolve(true);
          } else {
            resolve(false);
          }
        },
        fail(res) {
          reject(false);
        }
      });
    });
  }

  // 获取系统信息
  getSystemInfo() {
    return new Promise((resolve, reject) => {
      // #ifdef H5
      // H5 环境下使用 document 获取屏幕信息
      const windowHeight = window.innerHeight || document.documentElement.clientHeight;
      const windowWidth = window.innerWidth || document.documentElement.clientWidth;
      
      const systemInfo = {
        statusBarHeight: 0,
        windowHeight: windowHeight,
        windowWidth: windowWidth,
        platform: 'h5'
      };
      resolve(systemInfo);
      // #endif

      // #ifndef H5
      uni.getSystemInfo({
        success: (res) => {
          const systemInfo = {
            statusBarHeight: res.statusBarHeight || 0,
            windowHeight: res.windowHeight,
            windowWidth: res.windowWidth,
            platform: res.platform,
            system: res.system,
            brand: res.brand,
            model: res.model,
            pixelRatio: res.pixelRatio,
            screenHeight: res.screenHeight,
            screenWidth: res.screenWidth,
            safeArea: res.safeArea,
            // 微信小程序特有
            ...(res.platform === 'devtools' || res.platform === 'mp-weixin' ? {
              SDKVersion: res.SDKVersion,
              version: res.version
            } : {})
          };
          resolve(systemInfo);
        },
        fail: (err) => {
          console.error('获取系统信息失败:', err);
          // 返回默认值
          const defaultInfo = {
            statusBarHeight: 20,
            windowHeight: 667,
            windowWidth: 375,
            platform: 'unknown'
          };
          resolve(defaultInfo);
        }
      });
      // #endif
    });
  }

  // 计算 scroll-view 高度
  calculateScrollViewHeight(headerHeightRpx = 88) {
    return new Promise((resolve) => {
      this.getSystemInfo().then(systemInfo => {
        let headerHeightPx, totalHeaderHeight, scrollViewHeight;
        
        // #ifdef H5
        // H5 环境下状态栏高度为 0
        headerHeightPx = headerHeightRpx * (systemInfo.windowWidth / 750);
        totalHeaderHeight = headerHeightPx;
        scrollViewHeight = systemInfo.windowHeight - totalHeaderHeight;
        // #endif

        // #ifndef H5
        headerHeightPx = headerHeightRpx * (systemInfo.windowWidth / 750);
        totalHeaderHeight = systemInfo.statusBarHeight + headerHeightPx;
        scrollViewHeight = systemInfo.windowHeight - totalHeaderHeight;
        // #endif

        resolve({
          scrollViewHeight,
          systemInfo,
          headerHeightPx,
          totalHeaderHeight
        });
      }).catch(() => {
        // 出错时返回默认值
        resolve({
          scrollViewHeight: 500,
          systemInfo: null,
          headerHeightPx: 0,
          totalHeaderHeight: 0
        });
      });
    });
  }
}

export default new Routine();



