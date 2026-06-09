/*
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-05-06 16:44:25
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-05-29 18:07:20
 * @FilePath: /xingfujulebu_coach/src/main.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import 'uno.css'
import { createPinia } from 'pinia';
import uviewPlus from 'uview-plus'
import 'uview-plus/index.scss'

import {
	createSSRApp
} from "vue";
import App from "./App.vue";
const pinia = createPinia()

export function createApp() {
	const app = createSSRApp(App);
	app.use(pinia);
	app.use(uviewPlus, () => {
		return {
			options: {
				config: {
					unit: 'rpx'
				}
			}
		}
	})
	return {
		app,
	};
}
