/*
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-05-06 16:44:25
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-08-19 17:41:14
 * @FilePath: /xingfujulebu_coach/vite.config.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import Unocss from 'unocss/vite'

export default defineConfig({
  plugins: [
    uni(),
    Unocss(),
    AutoImport({
      imports: [
        'vue',
        'vue-router'
      ],
    }),
    Components()
  ],
  resolve: {
    alias: {
      '@': '/src'
    }
  },
  server: {
    port: 8080,
    host: '0.0.0.0',
    open: true,
    proxy: {
      // API代理
      '/api': {
        target: 'https://xingfujulebu.test03.qcw800.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      },
      // 腾讯地图API代理
      '/map-api': {
        target: 'https://apis.map.qq.com',
        secure: false,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/map-api/, '')
      },
      '/storage': {
        target: 'https://xingfujulebu.test03.qcw800.com',
        secure: false,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/storage/, '')
      }
    }
  }
})
