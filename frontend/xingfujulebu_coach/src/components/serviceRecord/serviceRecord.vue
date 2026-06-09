<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-06-03 14:23:38
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-28 19:42:40
 * @FilePath: /xingfujulebu_coach/src/components/serviceRecord/serviceRecord.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <view class="service-record-container">
    <view class="record-tabs">
      <view class="record-tab" v-for="item in tabs" :key="item.value" :class="item.value === currentTab ? 'active' : ''"
        @click="onTabChange(item.value)">{{ item.label }}</view>
    </view>
    <scroll-view scroll-y @scrolltolower="loadMore" :lower-threshold="100">
      <view class="record-list">
        <view v-for="(item, index) in recordList" :key="item.id || index" class="record-item" @click="item.status === 1 ? goDetail(item) : goReply(item)">
          <view class="record-header">
            <text class="record-time">{{ item.created_at }}</text>
            <text class="record-reply">{{ item.status === 1 ? '已回复' : '未回复' }}</text>
          </view>
          <view class="record-main">
            <image class="avatar" :src="item.avatar || '/static/images/default-avatar.png'" mode="aspectFill" />
            <view class="user-info">
              <view class="name-id">
                <text class="name">{{ item.nickname }}</text>
                <text class="id">({{ item.phone }})</text>
              </view>
              <view class="tags">
                【{{ filterType(item.type) }}】咨询【{{ item.problem }}】
              </view>
            </view>
            <view class="score">+ {{ formatFenToYuan(item.income) }}</view>
          </view>
          <view class="record-footer">
            <text class="detail-btn" v-if="item.status === 1" @click="goDetail(item)">详情</text>
            <text class="detail-btn" v-else @click="goReply(item)">去回答</text>
            <view class="reply-time" v-if="item.status === 1">回复时间：{{ item.updated_at || '--' }}</view>
          </view>
        </view>
        <!-- 空状态 -->
        <view v-if="!loading && recordList.length === 0" class="empty-tip">
          <image class="empty-image" src="@/static/images/empty.png" mode="aspectFit" />
          <text class="empty-text">暂无服务记录</text>
        </view>
        <!-- 加载中 -->
        <view v-if="loading" class="loading-more">
          <u-loading-icon></u-loading-icon>
          <text>加载中...</text>
        </view>
        <!-- 没有更多 -->
        <view v-if="finished && recordList.length > 0" class="no-more">
          <text>—— 已经到底了 ——</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { getServiceList } from '@/api/public';
import { formatFenToYuan } from '@/utils/index';
import { onShow } from '@dcloudio/uni-app';

const tabs = [
  { label: '待服务', value: 0 },
  { label: '已完成', value: 1 }
];

function filterType(type) {
  switch (type) {
    case 1:
      return '问答答';
    case 2:
      return '幸福100';
    case 3:
      return '幸福110';
    case 4:
      return '幸福120';
    case 5:
      return '幸福使者';
    case 6:
      return '评估报告';
    default:
      return '未分类';
  }
}

const recordList = ref([]);
const page = ref(1);
const pageSize = 10;
const total = ref(0);
const loading = ref(false);
const finished = ref(false);
const currentTab = ref(0);

onShow(() => {
  page.value = 1
  loadRecords()
})

const loadRecords = async (isLoadMore = false) => {
  if (loading.value || (finished.value && isLoadMore)) return;
  loading.value = true;
  try {
    const res = await getServiceList({ page: page.value, pageSize, status: currentTab.value });
    if (res.code === 0) {
      const list = res.data.data;
      total.value = res.data.count;
      if (isLoadMore) {
        recordList.value = [...recordList.value, ...list];
      } else {
        recordList.value = list;
      }
      finished.value = recordList.value.length >= (res.data.total || 0);
    }
  } catch (e) {
    uni.showToast({ title: '加载失败', icon: 'none' });
  } finally {
    loading.value = false;
  }
};

const onTabChange = (value) => {
  currentTab.value = value;
  page.value = 1;
  loadRecords();
};


const loadMore = () => {
  if (loading.value || finished.value) return;
  page.value += 1;
  loadRecords(true);
};

// 跳转回复页
const goReply = (item) => {
  uni.navigateTo({ url: `/pages/serviceReply/serviceReply?id=${item.id}` });
};

const goDetail = (item) => {
  // 跳转详情页，需根据实际路由调整
  uni.navigateTo({ url: `/pages/serviceDetail/serviceDetail?id=${item.id}` });
};

onMounted(() => {
  loadRecords();
});
</script>

<style lang="scss" scoped>
.service-record-container {
  min-height: 100vh;
  background: #f8f8f8;

  .record-tabs {
    display: flex;
    align-items: center;
    padding: 20rpx 16rpx;
    background: #fff;
    border-bottom: 1rpx solid #f8f8f8;
    gap: 24rpx;

    .record-tab {
      text-align: center;
      font-size: 24rpx;
      color: #333;
      padding: 8rpx 16rpx;
      border-bottom: 2rpx solid transparent;
      background: #f2f2f2;
      border-radius: 6rpx;

      &.active {
        background: #f92d47;
        color: #fff;
      }
    }
  }

  .record-list {
    padding: 0 16rpx;
  }

  .record-item {
    background: #fff;
    border-radius: 16rpx;
    margin: 20rpx 0;
    padding: 24rpx;
    box-shadow: 0 2rpx 8rpx rgba(235, 235, 235, 0.15);

    .record-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 18rpx;
      border-bottom: 1rpx solid #f8f8f8;

      .record-status {
        .status-done {
          background: #e5e5e5;
          color: #999;
          border-radius: 8rpx;
          padding: 4rpx 16rpx;
          font-size: 22rpx;
        }

        .status-service {
          background: #fc2642;
          color: #fff;
          border-radius: 8rpx;
          padding: 4rpx 16rpx;
          font-size: 22rpx;
        }
      }

      .record-time {
        color: #999;
        font-size: 22rpx;
      }

      .record-reply {
        color: #999;
        font-size: 22rpx;
      }
    }

    .record-main {
      display: flex;
      align-items: center;
      padding: 34rpx 0;
      border-bottom: 1rpx solid #f8f8f8;

      .avatar {
        width: 64rpx;
        height: 64rpx;
        border-radius: 50%;
        margin-right: 16rpx;
      }

      .user-info {
        flex: 1;

        .name-id {
          display: flex;
          align-items: center;
          font-size: 28rpx;
          color: #333;
          font-weight: 500;
        }

        .tags {
          margin-top: 6rpx;
          color: #1d2129;
          font-size: 26rpx;
          margin-top: 28rpx;
        }
      }

      .score {
        font-size: 36rpx;
        color: #1d2129;
        font-weight: bold;
        margin-left: 16rpx;
        font-weight: 700;
      }
    }

    .record-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 26rpx;

      .detail-btn {
        color: #fc2642;
        font-size: 26rpx;
        font-weight: 500;
      }

      .reply-time {
        color: #4e5969;
        font-size: 26rpx;
      }
    }
  }

  .empty-tip {
    padding-top: 120rpx;
    display: flex;
    flex-direction: column;
    align-items: center;

    .empty-image {
      width: 200rpx;
      height: 200rpx;
      margin-bottom: 20rpx;
    }

    .empty-text {
      font-size: 26rpx;
      color: #999;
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
      color: #999;
      margin-left: 10rpx;
    }
  }

  .no-more {
    text-align: center;
    padding: 30rpx 0;

    text {
      font-size: 24rpx;
      color: #999;
    }
  }
}
</style>
