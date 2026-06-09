<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-24 11:30:42
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-05-30 16:19:11
 * @FilePath: /xingfujulebu_app/src/pages/complete/exchangeSuccess/exchangeSuccess.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <view class="success-container">
    <!-- 内容区域 -->
    <view class="content">
      <!-- 成功图标 -->
      <view class="success-icon">
        <view class="check-circle">
          <image src="@/static/images/profile/bg_6.png" mode="widthFix"></image>
        </view>
      </view>

      <!-- 成功文字 -->
      <view class="success-text">兑换成功</view>

      <!-- 确定按钮 -->
      <view class="confirm-btn" @click="handleConfirm">确定</view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';

// 状态栏高度
const statusBarHeight = ref(20);

// 生命周期钩子
onMounted(() => {
  // 获取状态栏高度
  uni.getSystemInfo({
    success: (res) => {
      statusBarHeight.value = res.statusBarHeight || 20;
    }
  });
});

// 确定按钮点击
const handleConfirm = () => {
  // 根据业务需求可以跳转到订单列表页或首页
  uni.switchTab({
    url: '/pages/shop/shop'
  });
};
</script>

<style lang="scss" scoped>
.success-container {
  min-height: 100vh;
  background-color: #F8F8F8;
  display: flex;
  flex-direction: column;
  
  // 导航栏
  .navbar {
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: #FF3141;
    color: #FFFFFF;
    position: relative;
    height: 44px;
    
    .navbar-left {
      position: absolute;
      left: 30rpx;
      top: 50%;
      transform: translateY(-50%);
      width: 60rpx;
      height: 60rpx;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .navbar-title {
      font-size: 34rpx;
      font-weight: 500;
    }
    
    .navbar-right {
      width: 60rpx;
    }
  }
  
  // 内容区域
  .content {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 100rpx 40rpx;
    
    // 成功图标
    .success-icon {
      margin-top: 100rpx;
      margin-bottom: 40rpx;
      
      .check-circle {
        width: 146rpx;
        height: 146rpx;
        image{
          width: 100%;
          height: 100%;
        }
      }
    }
    
    // 成功文字
    .success-text {
      font-size: 36rpx;
      color: #333333;
      font-weight: 500;
      margin-bottom: 60rpx;
    }
    
    // 确定按钮
    .confirm-btn {
      position: fixed;
      bottom: 80rpx;
      left: 40rpx;
      right: 40rpx;
      height: 90rpx;
      line-height: 90rpx;
      background-color: #FF3141;
      color: #FFFFFF;
      text-align: center;
      font-size: 32rpx;
      border-radius: 45rpx;
    }
  }
}
</style>
