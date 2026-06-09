<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-17 11:21:49
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-05-26 11:41:31
 * @FilePath: /xingfujulebu_app/src/components/title/title.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <view class="title" :style="style">
    <text>{{ title }}</text>
  </view>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    required: true
  },
  style: {
    type: Object,
    default: () => ({})
  }
})
</script>

<style lang="scss" scoped>
.title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  position: relative;
  margin: 20rpx 0;
}
.title:before {
  content: '';
  width: 60rpx;
  height: 10rpx;
  position: absolute;
  left: 0;
  bottom: 0;
  background: linear-gradient(90deg, #fc2642 3%, rgba(252, 64, 64, 0.00) 95%);
  border-radius: 8rpx 2rpx 8rpx 2rpx;
}
</style>