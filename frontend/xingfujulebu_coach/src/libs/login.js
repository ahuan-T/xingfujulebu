/*
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-03-03 09:57:58
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-05-29 11:48:19
 * @FilePath: /xingfujulebu_app/libs/login.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import Cache from '../utils/cache';
import { Debounce } from '@/utils/validate.js'
import { useUserStore } from '@/store/modules/user';
import { LOGIN_STATUS, EXPIRES_TIME, USER_INFO, STATE_R_KEY } from '../config/cache';
import Routine from './routine';

export const toLogin = Debounce(_toLogin, 800)

function isWeixin() {
  // #ifdef H5
  const ua = navigator.userAgent.toLowerCase();
  return ua.match(/MicroMessenger/i) == "micromessenger";
  // #endif
  // #ifndef H5
  return false;
  // #endif
}

function prePage() {
  let pages = getCurrentPages();
  let prePage = pages[pages.length - 1];
  // #ifndef APP-PLUS
  return prePage.route;
  // #endif
  // #ifdef APP-PLUS
  return prePage.$page.fullPath;
  // #endif

}

function _toLogin(push, pathLogin) {
  const store = useUserStore();
  // #ifdef H5
  if (isWeixin()) {
    if (!uni.getStorageSync('authIng')) {
      store.logout();
    }
  } else {
    store.logout();
  }
  // #endif
  // #ifndef H5
  store.logout();
  // #endif
  let path = prePage();

  // #ifdef H5
  path = location.pathname + location.search;
  // #endif

  if (!pathLogin)
    pathLogin = '/page/users/login/index'
  Cache.set('login_back_url', path);
  // #ifdef H5
  if (isWeixin()) {
    let urlData = location.pathname + location.search
    if (urlData.indexOf('?') !== -1) {
      urlData += '&go_longin=1';
    } else {
      urlData += '?go_longin=1';
    }
    if (!Cache.has('snsapiKey')) {
      auth.oAuth('snsapi_base', urlData);
    } else {
      uni.navigateTo({
        url: '/pages/users/wechat_login/index',
      });
    }

  } else {
    uni.navigateTo({
      url: '/pages/users/login/index'
    })
  }
  // #endif

  // #ifdef MP 
  // uni.navigateTo({
  // 	url: '/pages/users/wechat_login/index'
  // })
  Routine.getCode()
    .then(code => {
      console.log(code)
      Routine.silenceAuth(code).then(res => {
        console.log(res)
      })
    })
    .catch(err => {
      uni.hideLoading();
    });
  // #endif

  // #ifdef APP-PLUS
  uni.navigateTo({
    url: '/pages/users/login/index'
  })
  // #endif

}

export function checkLogin() {
  const store = useUserStore();
  let token = Cache.get(LOGIN_STATUS);
  let expiresTime = Cache.get(EXPIRES_TIME);
  let newTime = Math.round(new Date() / 1000);
  if (expiresTime < newTime || !token) {
    uni.setStorageSync('authIng', false)
    Cache.clear(LOGIN_STATUS);
    Cache.clear(EXPIRES_TIME);
    Cache.clear(USER_INFO);
    Cache.clear(STATE_R_KEY);
    return false;
  } else {
    store.setToken(token);
    let userInfo = Cache.get(USER_INFO, true);
    if (userInfo) {
      store.setUserInfo(userInfo);
    }
    return true;
  }
}
