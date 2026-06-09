<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-17 14:26:10
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-04 16:20:54
 * @FilePath: /xingfujulebu_app/src/pages/users/activityDetails/activityDetails.vue
 * @Description: 活动详情页面
-->

<template>
  <view class="activity-details">
    <!-- 活动封面图 -->
    <view class="banner">
      <u-swiper :list="activityData.cover" height="500rpx" indicator indicatorMode="line" circular></u-swiper>
    </view>

    <!-- 活动信息 -->
    <view class="activity-info">
      <view class="activity-title">
        <text>{{ activityData.title }}</text>
        <view class="status-tag" v-if="activityData.status === 0">待审核</view>
        <view class="status-tag approved" v-if="activityData.status === 1">审核通过</view>
        <view class="status-tag rejected" v-if="activityData.status === 2">审核未通过</view>
      </view>

      <!-- 活动时间 -->
      <view class="info-item">
        <view class="info-icon">
          <up-icon name="clock" color="#333333" size="36rpx"></up-icon>
        </view>
        <text class="info-text">活动时间：{{ activityData.start_time }} - {{ activityData.end_time }}</text>
      </view>

      <!-- 活动地点 -->
      <view class="info-item">
        <view class="info-icon">
          <up-icon name="map" color="#333333" size="36rpx"></up-icon>
        </view>
        <text class="info-text">地址：{{ getAreaNameByCode(activityData.city) }}-{{ activityData.address }}</text>
      </view>

      <!-- 参与人数 -->
      <view class="info-item">
        <view class="info-icon">
          <up-icon name="account" color="#333333" size="36rpx"></up-icon>
        </view>
        <text class="info-text">活动参与人数：男{{ activityData.man_num }}人 / 女{{ activityData.woman_num }}人</text>
      </view>
    </view>

    <!-- 活动介绍 -->
    <view class="activity-intro">
      <view class="section-title">
        <Title title="活动介绍"></Title>
      </view>
      <view class="intro-content">
        <rich-text :nodes="activityData.content"></rich-text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { getActivityDetail } from '@/api/public';
import { getAreaNameByCode } from '@/utils/index';

// 活动数据
const activityData = ref({});

// 获取活动详情
const getActivityDetailData = async (id) => {
  // 实际项目中应该从服务器获取活动详情
  uni.showLoading({
    title: '加载中...'
  });
  const res = await getActivityDetail(id);
  uni.hideLoading();
  if (res.code === 0) {
    activityData.value = res.data.detail;
  }
};

onLoad((options) => {
  if (options.id) {
    getActivityDetailData(options.id);
  }
});
</script>

<style lang="scss" scoped>
.activity-details {
  min-height: 100vh;
  background: #f9f9f9;
  
  // 封面图片
  .banner {
    width: 100%;
    height: 500rpx;
    position: relative;
    
    .cover-image {
      width: 100%;
      height: 100%;
    }
  }
  
  // 活动信息
  .activity-info {
    margin-top: -40rpx;
    padding: 40rpx 30rpx;
    background-color: #FFFFFF;
    position: relative;
    z-index: 2;
    
    .activity-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30rpx;
      
      text {
        font-size: 32rpx;
        font-weight: bold;
        color: #333333;
        flex: 1;
      }
      
      .status-tag {
        padding: 8rpx 16rpx;
        background-color: #000000;
        color: #FFFFFF;
        font-size: 24rpx;
        border-radius: 6rpx;
      }
      .approved {
        color: #4e5969;
        background: #f9f9f9;
      }
      .rejected {
        background: #e998a35d;
        color: #f92d47;
      }
    }
    
    .info-item {
      display: flex;
      align-items: center;
      margin-bottom: 24rpx;
      
      .info-icon {
        width: 40rpx;
        height: 40rpx;
        margin-right: 20rpx;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      
      .info-text {
        font-size: 26rpx;
        color: #333333;
      }
    }
  }
  
  // 活动介绍
  .activity-intro {
    padding: 10rpx 30rpx;
    background-color: #FFFFFF;
    margin-top: 20rpx;
    
    .section-title {
      border-bottom: 1rpx solid #f6f6f6;
    }
    
    .intro-content {
      font-size: 28rpx;
      color: #666666;
      line-height: 1.8;
      margin-top: 20rpx;
    }
  }
}
</style>
