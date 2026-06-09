<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-16 15:00:23
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-06-03 13:26:09
 * @FilePath: /xingfujulebu_app/src/components/Navbar/Navbar.vue
 * @Description: 导航栏组件
-->
<template>
  <u-sticky>
    <view class="navbar" :style="[Navbarstyle, { paddingTop: statusBarHeight + 'px' }]">
      <view class="left-area" @click="goBack">
        <up-icon name="arrow-left" :color="titleColor" size="28"></up-icon>
      </view>
      <view class="center-area">
        <text class="title" :style="{ color: titleColor }">{{ title }}</text>
      </view>
    </view>
  </u-sticky>
</template>

<script setup>
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
const props = defineProps({
  title: {
    type: String,
    default: ''
  },
  titleColor: {
    type: String,
    default: '#000000'
  },
  showBack: {
    type: Boolean,
    default: true
  },
  background: {
    type: String,
    default: 'transparent'
  },
  Navbarstyle: {
    type: Object,
    default: () => ({})
  }
});

const statusBarHeight = ref(0);
const headerHeight = ref(0);
const menuButtonInfo = ref(null);

const getSystemInfo = () => {
  // #ifdef H5
  statusBarHeight.value = 0;
  headerHeight.value = 88 * (document.documentElement.clientWidth / 750);
  // #endif

  // #ifndef H5
  uni.getSystemInfo({
    success: (res) => {
      // 保存状态栏高度
      statusBarHeight.value = res.statusBarHeight;

      // APP平台需要特殊处理
      // #ifdef APP-PLUS
      // 确保headerHeight有合适的值，适配不同设备
      headerHeight.value = 44 + res.statusBarHeight; // 通常导航栏高度为44px + 状态栏高度
      // #endif

      // 非APP平台
      // #ifndef APP-PLUS
      headerHeight.value = 88 * (res.windowWidth / 750);
      // #endif

      // #ifdef MP-WEIXIN
      const buttonInfo = uni.getMenuButtonBoundingClientRect();
      menuButtonInfo.value = buttonInfo;
      // #endif
    },
    fail: (err) => {
      console.error('获取系统信息失败:', err);
      // 设置默认值以防止错误
      statusBarHeight.value = 20; // 默认状态栏高度
      headerHeight.value = 64; // 默认导航栏总高度
    }
  });
  // #endif
};

onLoad(() => {
  getSystemInfo()
})

const goBack = () => {
  if (props.showBack) {
    uni.navigateBack({
      fail: () => {
        uni.switchTab({
          url: '/pages/index/index'
        });
      }
    });
  }
};
</script>

<style lang="scss" scoped>
.navbar {
  width: 100%;
  display: flex;
  align-items: center;
  position: relative;
  height: 44px;
  
  .left-area {
    width: 88rpx;
    height: 100%;
    position: absolute;
    left: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
    
    .back-icon {
      width: 18rpx;
      height: 34rpx;
    }
  }
  
  .center-area {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    
    .title {
      font-size: 34rpx;
      font-weight: 500;
      color: #1D2129;
      text-align: center;
      font-family: PingFang SC, PingFang SC-Bold;
    }
  }
}
</style>
