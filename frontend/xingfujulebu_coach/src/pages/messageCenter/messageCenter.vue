<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-16 16:53:40
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-29 13:51:25
 * @FilePath: /xingfujulebu_app/src/pages/users/messageCenter/messageCenter.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <view class="message-center">
    <!-- 系统消息列表 -->
    <scroll-view scroll-y class="message-list" @scrolltolower="loadMore">
      <view class="message-item" v-for="(item, index) in systemMessageList" :key="index" @click="goToDetail(item)">
        <view class="message-content">
          <view class="message-content-top">
            <view class="message-title"><text v-if="item.read_status === 1" class="unread-icon"></text> {{ item.title }}
            </view>
            <view class="message-time">{{ item.created_at }}</view>
          </view>
          <view class="message-desc">{{ item.content }}</view>
        </view>
      </view>
      <!-- 加载中 -->
      <view class="loading-more" v-if="loading">
        <u-loading-icon></u-loading-icon>
        <text>加载中...</text>
      </view>
      <!-- 加载完成 -->
      <view class="loading-more" v-if="finished && !loading && systemMessageList.length > 0">
        <text>—— 哎呀，已经到底了啊 ——</text>
      </view>
      <!-- 空状态 -->
      <view class="empty-state" v-if="systemMessageList.length === 0 && !loading">
        <image class="empty-image" src="@/static/images/empty.png" mode="widthFix"></image>
        <text>暂无消息</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getMessageList } from '@/api/public';
import { onShow } from '@dcloudio/uni-app';

// 系统消息列表数据
const systemMessageList = ref([]);

const page = ref(1);

// 是否加载完成
const finished = ref(false);

const loading = ref(false);

const total = ref(0);

// 加载消息列表
const loadMessages = async () => {
  loading.value = true;
  // 根据不同的标签加载不同的消息列表
  const res = await getMessageList({
    page: page.value,
    limit: 10
  })
  if (res.code === 0) {
    if (page.value === 1) {
      systemMessageList.value = res.data.list
    } else {
      systemMessageList.value = [...systemMessageList.value, ...res.data.list]
    }
    total.value = res.data.count
    finished.value = systemMessageList.value.length >= total.value
  }
  loading.value = false;
};

// 查看消息详情
const goToDetail = (item) => {
  uni.navigateTo({
    url: `/pages/messageDetails/messageDetails?id=${item.id}&type=${item.type || 'system'}`
  });
};

// 加载更多
const loadMore = async () => {
  if (loading.value || finished.value) return;
  loading.value = true;
  page.value += 1;
  loadMessages();
};

onShow(() => {
  page.value = 1;
  loadMessages();
});
</script>

<style lang="scss" scoped>
.message-center {
  min-height: 100vh;
  background: #fafafa;
  display: flex;
  flex-direction: column;

  // 消息列表
  .message-list {
    height: calc(100vh - 120rpx);

    .message-item {
      background: #ffffff;
      border-radius: 12rpx;
      padding: 24rpx;
      margin: 24rpx;

      .message-content {
        display: flex;
        flex-direction: column;

        .message-content-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16rpx;

          .message-title {
            font-size: 30rpx;
            font-weight: 500;
            color: #333333;
            margin-right: 20rpx;
            display: flex;
            align-items: flex-start;
            flex: 1;
            line-height: 1.4;
            word-break: break-all;
            overflow: hidden;
            text-overflow: ellipsis;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            .unread-icon {
                width: 12rpx;
                height: 12rpx;
                background-color: #FC2642;
                border-radius: 50%;
                margin-right: 10rpx;
                display: inline-block;
                flex-shrink: 0;
                margin-top: 8rpx;
              }
          }

          .message-time {
            font-size: 26rpx;
            color: #4e5968;
            flex-shrink: 0;
            white-space: nowrap;
            min-width: 120rpx;
            text-align: right;
          }
        }

        .user-info {
          display: flex;
          align-items: center;
          margin-bottom: 16rpx;

          .avatar {
            width: 40rpx;
            height: 40rpx;
            border-radius: 50%;
            margin-right: 16rpx;
            background-color: #f5f5f5;
          }

          .user-name {
            font-size: 28rpx;
            font-weight: 500;
            color: #1d2129;
            margin-right: auto;
          }

          .message-time {
            font-size: 26rpx;
            color: #4e5968;
          }
        }

        .message-desc {
          font-size: 28rpx;
          color: #666666;
          line-height: 1.5;
          margin-bottom: 16rpx;
        }

        .comment-image {
          width: 120rpx;
          height: 120rpx;
          border-radius: 8rpx;
          background-color: #f5f5f5;
        }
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
}
</style>
