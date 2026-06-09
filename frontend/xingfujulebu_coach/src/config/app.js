/*
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-05-19 17:24:31
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-06-06 14:00:31
 * @FilePath: /xingfujulebu_coach/src/config/app.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

const config = {
  HTTP_REQUEST_URL: 'http://127.0.0.1:8000', // 请求域名
  
  HTTP_REQUEST_URL: 'https://xingfujulebu.test03.qcw800.com', // 请求域名
  HEADER: {
    'content-type': 'application/json',
    'Form-type': 'routine',
  }, // 请求头
  TOKENNAME: 'Authorization', // 回话密钥名称 请勿修改此配置
  EXPIRE: 0, // 缓存过期时间
  // 安卓密码
  ANDROID_PASSWORD: 'fFKlbAHz',
  // 苹果密码
  IOS_PASSWORD: '123456',
  // 腾讯地图key
  TENCENT_MAP_KEY: 'VPLBZ-B2AWQ-YL75N-273LN-B2HAZ-AJFVX',
  // 腾讯IM
  TENCENT_IM_APPID: 1600089063,
}

// 命名导出
export const EXPIRE = config.EXPIRE;

// 默认导出
export default {
  HTTP_REQUEST_URL: config.HTTP_REQUEST_URL,
  HEADER: config.HEADER,
  TOKENNAME: config.TOKENNAME,
  EXPIRE: config.EXPIRE,
  TENCENT_MAP_KEY: config.TENCENT_MAP_KEY,
  TENCENT_IM_APPID: config.TENCENT_IM_APPID,
}
