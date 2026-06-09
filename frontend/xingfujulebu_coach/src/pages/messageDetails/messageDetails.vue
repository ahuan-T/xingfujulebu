<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-16 17:44:52
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-28 16:02:23
 * @FilePath: /xingfujulebu_app/src/pages/users/messageDetails/messageDetails.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <view class="message-details">
    <!-- 消息内容 -->
    <view class="message-content">
      <!-- 消息标题 -->
      <view class="message-title">
        <text>{{ messageData.title }}</text>
      </view>
      
      <!-- 消息时间 -->
      <view class="message-time">
        <text>{{ messageData.created_at }}</text>
      </view>
      
      <!-- 消息详细内容 -->
      <view class="message-detail">
        <rich-text :nodes="messageData.content"></rich-text>
        <text class="join-group" v-if="messageData.type == 5" @click="joinGroup(messageData)">进群</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { getNoticeDetail } from '@/api/public.js';

// 消息数据
const messageData = ref({});

// 获取消息详情
const getMessageDetail = async (id, type) => {
  const res = await getNoticeDetail(id);
  if (res.code === 0) {
    messageData.value = res.data.list;
  }
};

onLoad((options) => {
  // 获取传递的参数
  if (options.id) {
    getMessageDetail(options.id, options.type || 'system');
  }
});

const joinGroup = (item) => {
  const groupObj = {
    group_id: item.group_id,
    group_name: item.group_name,
    maxmembercount: item.maxmembercount,
    in_group: true
  }
  uni.navigateTo({
    url: `/pages/application/groupChat/groupChat?groupObj=${JSON.stringify(groupObj)}`
  });
};
</script>

<style lang="scss" scoped>
.message-details {
  min-height: 100vh;
  background-color: #FFFFFF;
  
  // 顶部导航栏
  .header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 100;
    height: 88rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    
    .back-btn {
      position: absolute;
      left: 32rpx;
      height: 44rpx;
      width: 44rpx;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .title {
      font-size: 36rpx;
      font-weight: 500;
      color: #FFFFFF;
    }
  }
  
  // 消息内容区域
  .message-content {
    padding: 30rpx;
    
    .message-title {
      font-size: 36rpx;
      font-weight: bold;
      color: #1D2129;
      margin-bottom: 24rpx;
    }
    
    .message-time {
      font-size: 26rpx;
      color: #4E5968;
      margin-bottom: 48rpx;
    }
    
    .message-detail {
      font-size: 28rpx;
      color: #1D2129;
      line-height: 1.8;
      .join-group {
        color: #007AFF;
        text-decoration: underline;
      }
      
      :deep(p) {
        margin-bottom: 20rpx;
      }
    }
  }
}
</style>
