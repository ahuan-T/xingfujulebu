<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-24 11:42:48
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-06-26 10:47:13
 * @FilePath: /xingfujulebu_app/src/pages/complete/exchangeRecord/exchangeRecord.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <view class="exchange-record-container">
    <!-- 记录列表 -->
    <scroll-view 
      class="record-list" 
      scroll-y 
      @scrolltolower="loadMore" 
      @scroll="onScroll"
      refresher-enabled="true"
      :refresher-triggered="refresherTriggered" 
      @refresherrefresh="onRefresherRefresh" 
      refresher-threshold="80"
      refresher-default-style="black" 
      refresher-background="#fafafa"
      lower-threshold="50"
      :style="{ height: scrollViewHeight + 'px' }"
    >
      
      <view class="record-item" v-for="(item, index) in exchangeRecords" :key="index" @click="goToDetail(item.id)">
        <image class="product-image" :src="item.good.cover" mode="aspectFill"></image>
        <view class="record-info">
          <view class="product-name">{{ item.good.name }}</view>
          <view class="price-info">
            <text class="price-value">{{ formatFenToYuan(item.price) }}</text>
            <text class="price-unit">幸福豆</text>
          </view>
          <view class="exchange-time">兑换时间：{{ item.createtime }}</view>
        </view>
        <view class="quantity-arrow">
          <u-icon name="arrow-right" color="#333333" size="35rpx"></u-icon>
          <text class="quantity">×{{ item.num }}</text>
        </view>
      </view>

      <!-- 加载中 -->
      <view class="loading-more" v-if="loading">
        <u-loading-icon></u-loading-icon>
        <text>加载中...</text>
      </view>

      <!-- 没有更多数据 -->
      <view class="no-more" v-if="!loading && finished && exchangeRecords.length > 0">
        <text>—— 哎呀，已经到底了啊 ——</text>
      </view>

      <!-- 无记录提示 -->
      <view class="empty-tip" v-if="!loading && exchangeRecords.length === 0">
        <image class="empty-image" src="@/static/images/empty.png" mode="aspectFit"></image>
        <text class="empty-text">暂无兑换记录</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { getOrderList } from '@/api/index';
import { formatFenToYuan } from '@/utils/index';
import { onPullDownRefresh, onReachBottom } from '@dcloudio/uni-app'
import Routine from '@/libs/routine';

// 状态栏高度
const statusBarHeight = ref(20);

// 兑换记录数据
const exchangeRecords = ref([]);

// 总条数
const total = ref(0);

// 当前页
const currentPage = ref(1);

// 加载状态
const loading = ref(false);

const finished = ref(false)

const refresherTriggered = ref(false); // scroll-view 下拉刷新状态
const scrollViewHeight = ref(0); // scroll-view 高度

// 生命周期钩子
onMounted(async () => {
  // 使用 routine.js 计算 scroll-view 高度
  try {
    const heightInfo = await Routine.calculateScrollViewHeight(88); // 88rpx 是导航栏高度
    scrollViewHeight.value = heightInfo.scrollViewHeight;
    statusBarHeight.value = heightInfo.systemInfo.statusBarHeight;
    
    console.log('高度计算信息:', {
      scrollViewHeight: scrollViewHeight.value,
      statusBarHeight: statusBarHeight.value,
      windowHeight: heightInfo.systemInfo.windowHeight,
      platform: heightInfo.systemInfo.platform
    });
  } catch (error) {
    console.error('计算高度失败:', error);
    // 使用默认值
    scrollViewHeight.value = 500;
  }

  // 加载数据
  loadExchangeRecords();
});

// 跳转到详情
const goToDetail = (id) => {
  uni.navigateTo({
    url: `/pages/exchangeDerails/exchangeDerails?id=${id}`
  });
};

// 加载兑换记录
const loadExchangeRecords = async (isRefresh = false) => {
  if (loading.value) return;
  loading.value = true;
  
  try {
    if (isRefresh) {
      currentPage.value = 1;
      finished.value = false;
    }
    
    const res = await getOrderList({
      page: currentPage.value,
      pageSize: 8
    });
    
    if (res.code === 0) {
      const newList = res.data.list || [];
      total.value = res.data.total || 0;
      
      if (isRefresh || currentPage.value === 1) {
        // 刷新或第一页时替换数据
        exchangeRecords.value = newList;
      } else {
        // 加载更多时追加数据
        exchangeRecords.value = [...exchangeRecords.value, ...newList];
      }
      
      // 判断是否还有更多数据
      const currentTotal = exchangeRecords.value.length;
      console.log('当前数据条数:', currentTotal, '总条数:', total.value, '当前页:', currentPage.value);
      
      if (currentTotal >= total.value) {
        finished.value = true;
        console.log('已加载完全部数据');
      } else {
        finished.value = false;
        console.log('还有更多数据');
      }
    }
  } catch (error) {
    console.error('加载兑换记录失败:', error);
  } finally {
    loading.value = false;
  }
};

// 滚动事件监听
const onScroll = (e) => {
  console.log('滚动事件:', e.detail);
};

// 触底加载
const loadMore = async () => {
  console.log('=== 触底加载触发 ===');
  console.log('触底状态:', {
    loading: loading.value,
    finished: finished.value,
    currentPage: currentPage.value,
    currentTotal: exchangeRecords.value.length,
    total: total.value,
    scrollViewHeight: scrollViewHeight.value
  });
  
  if (loading.value) {
    console.log('正在加载中，跳过');
    return;
  }
  
  if (finished.value) {
    console.log('已加载完全部数据，跳过');
    return;
  }
  
  console.log('开始加载下一页');
  currentPage.value += 1;
  await loadExchangeRecords();
};

// 下拉刷新
const onRefresherRefresh = async () => {
  refresherTriggered.value = true;
  await loadExchangeRecords(true);
  setTimeout(() => {
    refresherTriggered.value = false;
  }, 500);
};

// 页面级下拉刷新（兼容）
onPullDownRefresh(async () => {
  await loadExchangeRecords(true);
  uni.stopPullDownRefresh();
});

// 页面级触底事件（备选方案）
onReachBottom(() => {
  console.log('页面触底事件触发');
  loadMore();
});
</script>

<style lang="scss" scoped>
.exchange-record-container {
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
    font-size: 24rpx;
    color: #999999;
  }

  // 记录列表
  .record-list {
    flex: 1;
    padding: 20rpx 0;
  }

  .record-item {
    margin: 0 30rpx 20rpx;
    background-color: #FFFFFF;
    border-radius: 16rpx;
    box-shadow: 0rpx 6rpx 12rpx 0rpx rgba(235, 235, 235, 0.30);
    padding: 24rpx;
    display: flex;
    align-items: center;

    .product-image {
      width: 154rpx;
      height: 154rpx;
      border-radius: 12rpx;
      background-color: #F5F5F5;
    }

    .record-info {
      flex: 1;
      margin-left: 20rpx;

      .product-name {
        font-size: 28rpx;
        color: #333333;
        margin-bottom: 10rpx;
      }

      .price-info {
        display: flex;
        align-items: baseline;
        margin-bottom: 10rpx;

        .price-value {
          font-size: 32rpx;
          color: #FF3141;
          font-weight: bold;
        }

        .price-unit {
          font-size: 24rpx;
          color: #999999;
          margin-left: 4rpx;
        }
      }

      .exchange-time {
        font-size: 24rpx;
        color: #999999;
      }
    }

    .quantity-arrow {
      height: 154rpx;
      display: flex;
      justify-content: space-between;
      flex-direction: column;

      align-items: center;

      .quantity {
        font-size: 28rpx;
        color: #333333;
      }
    }
  }

  // 空状态
  .empty-tip {
    padding-top: 200rpx;
    display: flex;
    flex-direction: column;
    align-items: center;

    .empty-image {
      width: 400rpx;
      height: 400rpx;
      margin-bottom: 20rpx;
    }

    .empty-text {
      font-size: 24rpx;
      color: #999999;
    }
  }
}
</style>
