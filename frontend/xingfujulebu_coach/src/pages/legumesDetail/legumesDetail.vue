<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-15 16:32:45
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-10 15:28:45
 * @FilePath: /xingfujulebu_app/src/pages/users/legumesDetail/legumesDetail.vue
 * @Description: 幸福豆明细页面
-->
<template>
  <view class="legumes-detail">
    <!-- 交易记录列表 -->
    <scroll-view 
      scroll-y 
      @scrolltolower="loadMore" 
      :lower-threshold="100"
      :style="{height: scrollViewHeight + 'px'}"
      refresher-enabled="true"
      :refresher-triggered="refresherTriggered"
      @refresherrefresh="onRefresherRefresh"
    >
      <view class="transaction-list">
        <view class="transaction-item" v-for="(item, index) in transactionList" :key="index">
          <view class="transaction-info">
            <text class="transaction-type">{{ item.channel_name }} {{ item.order_title ? `(${item.order_title})` : '' }}</text>
            <text class="transaction-time">{{ item.createtime }}</text>
          </view>
          <text class="transaction-amount" :class="item.type == 1 ? 'income' : 'expense'">
            {{ item.type === 1 ? '+' : '-' }} {{ formatFenToYuan(item.score) }}
          </text>
        </view>
        <!-- 加载状态 -->
        <view class="loading-more" v-if="loading">
          <u-loading-icon></u-loading-icon>
          <text>加载中...</text>
        </view>
        <!-- 没有更多数据 -->
        <view class="no-more" v-if="finished && transactionList.length > 0">
          <text>—— 已经到底了 ——</text>
        </view>
        <!-- 空状态 -->
        <view class="empty-state" v-if="transactionList.length === 0 && !loading">
          <image class="empty-image" src="@/static/images/empty.png" mode="widthFix"></image>
          <text>暂无交易记录</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup name="legumesDetail">
import { ref, onMounted } from 'vue';
import { onPageScroll, onPullDownRefresh } from '@dcloudio/uni-app';
import { getMyBeanDetail } from '@/api/public';
import { formatFenToYuan } from '@/utils/index';
import Routine from '@/libs/routine';

const headerBackgroundColor = ref('transparent'); // 头部背景颜色
const page = ref(1);
const total = ref(0);
// 交易记录数据
const transactionList = ref([]);
// 加载状态
const loading = ref(false);
// 是否已加载全部数据
const finished = ref(false);
// 页面大小
const pageSize = 10;
// scroll-view高度
const scrollViewHeight = ref(500);
// 下拉刷新状态
const refresherTriggered = ref(false);

onPageScroll((res) => {
  // 计算透明度，最大滚动距离为40，将滚动距离映射到0-1的透明度范围
  const opacity = Math.min(res.scrollTop / 40, 1);
  // 使用rgba来实现平滑的透明度过渡，阴影只在底部
  headerBackgroundColor.value = `linear-gradient(180deg, rgba(255, 235, 228, ${opacity}) 0%, rgba(255, 247, 242, ${opacity}) 100%);
		box-shadow: 0 1px 4px -1px rgba(0, 0, 0, ${opacity * 0.08})`;
})

const getMyBeanDetailData = async (isLoadMore = false) => {
  // 如果正在加载或已加载全部，则不再请求
  if (loading.value || (finished.value && isLoadMore)) return;
  
  loading.value = true;
  
  try {
    const res = await getMyBeanDetail({
      page: page.value,
      pageSize: pageSize
    });
    
    if(res.code == 0) {
      if (isLoadMore) {
        // 追加数据
        transactionList.value = [...transactionList.value, ...res.data.list];
      } else {
        // 重置数据
        transactionList.value = res.data.list;
      }
      
      total.value = res.data.total;
      
      // 判断是否已加载全部数据
      finished.value = transactionList.value.length >= total.value;
      
      console.log(`已加载 ${transactionList.value.length}/${total.value} 条记录，是否全部加载: ${finished.value}`);
    }
  } catch (error) {
    console.error('获取幸福豆明细失败:', error);
    uni.showToast({
      title: '获取数据失败',
      icon: 'none'
    });
  } finally {
    loading.value = false;
  }
}

// 加载更多
const loadMore = () => {
  console.log('触发加载更多');
  if (loading.value || finished.value) return;
  
  page.value += 1;
  getMyBeanDetailData(true);
}

// 下拉刷新
const onRefresherRefresh = async () => {
  refresherTriggered.value = true;
  page.value = 1;
  finished.value = false;
  await getMyBeanDetailData();
  setTimeout(() => {
    refresherTriggered.value = false;
  }, 500);
}

// 页面级下拉刷新（兼容）
onPullDownRefresh(async () => {
  page.value = 1;
  finished.value = false;
  await getMyBeanDetailData();
  uni.stopPullDownRefresh();
});

onMounted(async () => {
  // 计算scroll-view高度
  const heightInfo = await Routine.calculateScrollViewHeight(88);
  console.log(heightInfo)
  scrollViewHeight.value = heightInfo.scrollViewHeight;
  getMyBeanDetailData();
});
</script>

<style lang="scss" scoped>
.legumes-detail {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFEBE4 0%, #fff7f2 14%, #ffffff 38%);
  display: flex;
  flex-direction: column;
  
  // 交易记录列表
  .transaction-list {
    flex: 1;
    padding: 0 24rpx;
    height: 100vh;
    
    .transaction-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 30rpx 0;
      border-bottom: 1rpx solid rgba(0, 0, 0, 0.05);
      
      .transaction-info {
        display: flex;
        flex-direction: column;
        
        .transaction-type {
          font-size: 32rpx;
          color: #333;
          margin-bottom: 8rpx;
        }
        
        .transaction-time {
          font-size: 26rpx;
          color: #999;
        }
      }
      
      .transaction-amount {
        font-size: 36rpx;
        font-weight: 500;
        
        &.income {
          color: #1D2129;
        }
        
        &.expense {
          color: #ff3b4e;
        }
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
      
      text {
        font-size: 24rpx;
        color: #999999;
      }
    }
    
    .empty-state {
      padding: 100rpx 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      
      .empty-image {
        width: 200rpx;
        height: 200rpx;
        margin-bottom: 20rpx;
      }
      
      text {
        font-size: 28rpx;
        color: #999999;
      }
    }
  }
}
</style>
