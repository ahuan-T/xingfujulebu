/*
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-05-19 17:24:39
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-04 14:42:23
 * @FilePath: /xingfujulebu_coach/src/config/cache.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

// 用户登录状态
export const LOGIN_STATUS = 'LOGIN_STATUS';

// 用户信息
export const USER_INFO = 'USER_INFO';

// 用户ID
export const UID = 'UID';

// 过期时间
export const EXPIRES_TIME = 'EXPIRES_TIME';

// 状态记录键
export const STATE_R_KEY = 'STATE_R_KEY';

// 定位信息
export const LOCATION_INFO = 'LOCATION_INFO';

// 其他缓存相关的常量
export const CACHE_CONFIG = {
  LOGIN_STATUS,
  USER_INFO,
  UID,
  EXPIRES_TIME,
  STATE_R_KEY,
  LOCATION_INFO
  // 可以添加其他缓存相关的配置
};

export default CACHE_CONFIG;
