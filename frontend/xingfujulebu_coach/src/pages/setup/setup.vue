<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-21 15:29:32
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-29 13:25:02
 * @FilePath: /xingfujulebu_app/src/pages/users/setup/setup.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <view class="setup-container">
    <!-- 设置列表 -->
    <view class="settings-list">
      <!-- 条款和政策 -->
      <view class="setting-item" @click="navigateTo('commitmentLetter')">
        <view class="item-title">承诺书</view>
        <view class="item-arrow">
          <u-icon name="arrow-right" color="#C8C9CC" size="36rpx"></u-icon>
        </view>
      </view>

      <view class="setting-item" @click="navigateTo('privacyAgreement')">
        <view class="item-title">隐私协议</view>
        <view class="item-arrow">
          <u-icon name="arrow-right" color="#C8C9CC" size="36rpx"></u-icon>
        </view>
      </view>

      <view class="setting-item" @click="navigateTo('userAgreement')">
        <view class="item-title">用户协议</view>
        <view class="item-arrow">
          <u-icon name="arrow-right" color="#C8C9CC" size="36rpx"></u-icon>
        </view>
      </view>
      <view class="setting-item">
        <view class="item-title">版本号</view>
        <view class="item-arrow">
          <text class="item-text">v.{{ version }}</text>
        </view>
      </view>

      <!-- 实名认证 -->
      <!-- <view class="setting-item" @click="navigateTo('accountManagement')">
        <view class="item-title">实名认证</view>
        <view class="item-arrow">
          <text class="item-text">已认证</text>
          <u-icon name="arrow-right" color="#C8C9CC" size="36rpx"></u-icon>
        </view>
      </view> -->
    </view>

    <!-- 退出登录按钮 -->
    <view class="logout-box">
      <view class="logout-button" @click="logout">
        退出登录
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { useUserStore } from '@/store/modules/user';
import manifest from '@/manifest.json';
const userStore = useUserStore();
const version = manifest.versionName;

// 跳转到指定页面
const navigateTo = (page) => {
  const pageMap = {
    commitmentLetter: '/pages/agreement/agreement?type=commitmentLetter', // 承诺书
    privacyAgreement: '/pages/agreement/agreement?type=privacyAgreement', // 隐私协议
    userAgreement: '/pages/agreement/agreement?type=userAgreement', // 用户协议
  };
  
  const url = pageMap[page];
  if (url) {
    uni.navigateTo({
      url
    });
  } else {
    uni.showToast({
      title: '功能开发中',
      icon: 'none'
    });
  }
};

// 退出登录
const logout = () => {
  uni.showModal({
    title: '提示',
    content: '确认退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        // 清除登录信息
        userStore.LOGOUT()
        uni.reLaunch({
          url: '/pages/guide/guide'
        });
      }
    }
  });
};
</script>

<style lang="scss" scoped>
.setup-container {
  min-height: 100vh;
  background-color: #F5F5F5;
  display: flex;
  flex-direction: column;
  padding: 24rpx;
  
  // 设置列表
  .settings-list {
    background-color: #FFFFFF;
    border-radius: 16rpx;
    
    .setting-item {
      height: 110rpx;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 30rpx;
      border-bottom: 1px solid #F5F5F5;
      
      .item-title {
        font-size: 30rpx;
        color: #333333;
      }
      
      .item-arrow {
        display: flex;
        align-items: center;
      }
    }
  }

  .logout-box {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 24rpx 30rpx calc(20rpx + env(safe-area-inset-bottom));
    background: #ffffff;
    box-shadow: 0rpx 0rpx 12rpx 0rpx rgba(238, 239, 241, 0.50);
    // 退出登录按钮
    .logout-button {
      height: 90rpx;
      line-height: 90rpx;
      text-align: center;
      background: #f6f7f9;
      color: #333333;
      font-size: 30rpx;
      border-radius: 8rpx;
    }
  }
}
</style>
