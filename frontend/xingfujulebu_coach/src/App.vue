<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-05-06 16:44:25
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-04 17:03:25
 * @FilePath: /xingfujulebu_coach/src/App.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<script>
import im from '@/libs/im.js';
import { useUserStore } from '@/store/modules/user';
export default {
  onLaunch: function () {
    const userStore = useUserStore();
    const userID = userStore.uid || uni.getStorageSync('UID');
    if (userID) {
      im.init(userID);
    }
  },
  onShow: function () {
    console.log('App Show')
  },
  onHide: function () {
    console.log('App Hide')
  },
}
</script>

<style>
  /*每个页面公共css */
  @import 'static/css/base.css';
  @import 'static/css/style.scss';
</style>
