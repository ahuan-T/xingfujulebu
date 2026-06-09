<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-17 09:49:35
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-10 15:18:02
 * @FilePath: /xingfujulebu_app/src/pages/users/organizeActivities/organizeActivities.vue
 * @Description: 组织发布活动页面
-->
<template>
  <view class="organize-activities">
    <!-- 标签切换 -->
    <view class="tabs">
      <u-tabs :list="tabList" @click="clickTab" :current="tabIndex" lineWidth="120rpx" lineHeight="10rpx"
        :activeStyle="{ color: '#FC2642', fontWeight: 'bold' }"></u-tabs>
    </view>

    <!-- 活动列表 -->
    <scroll-view scroll-y @scrolltolower="loadMore">
      <view class="activity-list">
        <view class="activity-item" v-for="(item, index) in pendingList" :key="index" @click="goToDetail(item)">
          <image class="activity-image" :src="item.cover[0]" mode="aspectFill"></image>
          <view class="activity-info">
            <view class="activity-name">
              <text>{{ item.title }}</text>
              <up-icon name="arrow-right" color="#1d2129" size="28rpx"></up-icon>
            </view>
            <view class="activity-location">
              <text>活动地点：{{ item.address }}</text>
            </view>
            <text class="activity-time">活动时间：{{ item.start_time }} - {{ item.end_time }}</text>
          </view>
        </view>
        <view class="empty-state" v-if="pendingList.length === 0 && !loading">
          <image class="empty-image" src="@/static/images/empty.png" mode="widthFix"></image>
          <text>暂无活动</text>
        </view>
        <!-- 加载中 -->
        <view class="loading-more" v-if="loading">
          <u-loading-icon></u-loading-icon>
          <text>加载中...</text>
        </view>
        <!-- 没有更多数据 -->
        <view class="no-more" v-if="finished && !loading && pendingList.length > 0">
          <text>—— 哎呀，已经到底了啊 ——</text>
        </view>
      </view>
    </scroll-view>
    <view class="activity-footer">
      <view class="activity-btn" @click="goToReleaseActivity">
        <text>发布活动</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { getMyActivityList } from '@/api/public';

// 标签数据
const tabList = ref([
  { name: '待审核', key: 3 },
  { name: '审核通过（已发布）', key: 1 },
  { name: '审核未通过', key: 2 }
]);

const tabIndex = ref(0);
// 状态
const status = ref(0);
// 当前页
const page = ref(1);
// 总条数
const total = ref(0);
// 是否加载中
const loading = ref(false);
// finished
const finished = ref(false);
// 活动数据
const pendingList = ref([]);

// 切换标签
const clickTab = (item, index) => {
  tabIndex.value = index;
  status.value = item.key;
  page.value = 1;
  getActivityList();
};

const loadMore = () => {
  if (loading.value || finished.value) return;
  // 判断是否还有更多
  if (pendingList.value.length >= total.value) {
    finished.value = true;
    return;
  }
  page.value++;
  getActivityList();
}

// 跳转到活动详情
const goToDetail = (item) => {
  uni.navigateTo({
    url: `/pages/activityDetails/activityDetails?id=${item.id}`
  });
};

// 获取活动列表
const getActivityList = async () => {
  loading.value = true;
  const res = await getMyActivityList({
    page: page.value,
    status: status.value,
    pageSize: 10
  })
  if (res.code === 0) {
    total.value = res.data.count;
    if (page.value === 1) {
      pendingList.value = res.data.list;
    } else {
      pendingList.value = [...pendingList.value, ...res.data.list];
    }
    // 判断是否加载完全部
    finished.value = pendingList.value.length >= total.value;
  }
  loading.value = false;
};

// 跳转到发布活动页面
const goToReleaseActivity = () => {
  uni.navigateTo({
    url: '/pages/releaseActivity/releaseActivity'
  });
};

onMounted(() => {
  getActivityList();
});
</script>

<style lang="scss" scoped>
.organize-activities {
  min-height: 100vh;
  background: #fafafa;

  // 标签切换区域
  .tabs {
    display: flex;
    background-color: #FFFFFF;
    box-shadow: 0px 6rpx 12rpx 0px rgba(201, 201, 201, 0.16);
    // padding: 20rpx 20rpx;
  }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 80rpx 0;

    .empty-image {
      width: 320rpx;
      height: 320rpx;
      margin-bottom: 20rpx;
    }

    text {
      font-size: 28rpx;
      color: #999999;
    }
  }

  .loading-more {
    text-align: center;
    padding: 30rpx 0;
    display: flex;
    align-items: center;
    justify-content: center;

    text {
      font-size: 24rpx;
      color: #999999;
      margin-left: 10rpx;
    }
  }

  .no-more {
    text-align: center;
    padding: 30rpx 0;
    margin-bottom: 20rpx;

    text {
      font-size: 24rpx;
      color: #999999;
    }
  }

  // 活动列表
  .activity-list {
    display: flex;
    flex-direction: column;
    padding: 20rpx;

    .empty-tip {
      text-align: center;
      padding: 60rpx 0;
      color: #999999;
      font-size: 28rpx;
    }

    .activity-item {
      margin-bottom: 30rpx;
      border-radius: 12rpx;
      background-color: #FFFFFF;
      box-shadow: 0px 6rpx 30rpx 0px rgba(235, 235, 235, 0.45);
      overflow: hidden;
      display: flex;
      padding: 24rpx;
      align-items: center;

      .activity-image {
        width: 200rpx;
        height: 160rpx;
        border-radius: 8rpx;
        margin-right: 24rpx;
        background-color: #f0f0f0;
        flex-shrink: 0;
      }

      .activity-info {
        display: flex;
        flex-direction: column;
        gap: 20rpx;

        .activity-name {
          font-size: 28rpx;
          font-weight: bold;
          color: #1d2129;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .activity-location {
          font-size: 20rpx;
          color: #f57100;

          text {
            background: #fcf8e9;
            padding: 8rpx 16rpx;
            border-radius: 4rpx;
          }
        }

        .activity-time {
          font-size: 26rpx;
          color: #1d2129;
        }
      }
    }
  }

  .activity-footer {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: #FFFFFF;
    box-shadow: 0px -6rpx 12rpx 0px rgba(238, 239, 241, 0.50);
    padding: 20rpx 24rpx 72rpx;

    .activity-btn {
      width: 100%;
      height: 90rpx;
      background: #FC2642;
      border-radius: 8rpx;
      text-align: center;
      line-height: 90rpx;
      color: #FFFFFF;
      font-size: 28rpx;
    }
  }
}
</style>