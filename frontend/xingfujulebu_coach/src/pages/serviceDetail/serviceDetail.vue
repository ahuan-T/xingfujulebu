<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-06-03 17:15:37
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-28 18:46:55
 * @FilePath: /xingfujulebu_coach/src/pages/serviceDetail/serviceDetail.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <view class="service-detail-container">
    <!-- 基本信息 -->
    <view class="section card">
      <view class="row">
        <view class="label">姓名</view>
        <view class="value">{{ detail.nickname }}</view>
      </view>
      <view class="row">
        <view class="label">地区、地址信息</view>
        <view class="value">{{ detail.city }}{{ detail.address }}</view>
      </view>
      <view class="row">
        <view class="label">性别</view>
        <view class="value">{{ detail.gender == 1 ? '男' : '女' }}</view>
      </view>
      <!-- <view class="row">
        <view class="label">工作单位</view>
        <view class="value">{{ detail.unit || '--' }}</view>
      </view>
      <view class="row">
        <view class="label">工作岗位</view>
        <view class="value">{{ detail.career || '--' }}</view>
      </view> -->
      <view class="row">
        <view class="label">手机号</view>
        <view class="value">{{ detail.phone || '--' }}</view>
      </view>
      <view class="row">
        <view class="label">邮箱</view>
        <view class="value">{{ detail.email || '--' }}</view>
      </view>
      <view class="row">
        <view class="label">微信</view>
        <view class="value">{{ detail.wechat || '--' }}</view>
      </view>
    </view>

    <!-- 要咨询的问题 -->
    <view class="section card">
      <view class="section-title">要咨询的问题</view>
      <view class="section-content">{{ detail.problem }}</view>
    </view>

    <!-- 辅助信息 -->
    <view class="section card">
      <view class="section-title">辅助信息</view>
      <view class="section-content">
        <view v-if="detail.video && detail.video.length > 0">
          <view class="info-label">视频上传</view>
          <view class="media-video">
            <video
              v-for="item in detail.video"
              :key="item"
              :src="item"
              controls
              style="
                width: 100%;
                height: 360rpx;
                border-radius: 12rpx;
                background: #f9f9f9;
              "
              />
          </view>
        </view>
        <view v-if="detail.cover && detail.cover.length > 0">
          <view class="info-label">图片</view>
          <view class="media-cover">
            <image :src="detail.cover" mode="aspectFill" />
          </view>
        </view>
        <view v-if="detail.sound && detail.sound.length > 0">
          <view class="info-label">录音文件</view>
          <view class="media-audio" @click="playAudio(detail.sound)">
            <u-icon name="mic" size="36" color="#FC2642" />
            <text>{{ isPlaying ? '暂停' : '播放' }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 线下沟通后回复 -->
    <view class="section card">
      <view class="section-title">线下沟通后回复</view>
      <view class="section-content">{{ detail.reply || '--' }}</view>
      <view class="feedback-row">
        <view>反馈人</view>
        <view class="feedback-user">
          <image class="avatar" :src="detail.reply_avatar || '/static/images/default-avatar.png'" />
          <text class="name">{{ detail.real_name }}</text>
        </view>
      </view>
      <view class="feedback-row">
        <text>反馈时间</text>
        <text>{{ detail.updated_at }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { onLoad } from '@dcloudio/uni-app';
import { ref, onMounted, onUnmounted } from 'vue';
import { getServiceDetail } from '@/api/public'; // 需你补充接口

const detail = ref({});

const audioCtx = ref(null);
const isPlaying = ref(false);

onLoad((options) => {
  console.log('wop',options);
  const id = options.id;
  getServiceDetailData(id);
});

const playAudio = (audioUrl) => {
  if (!audioUrl) {
    uni.showToast({ title: '无音频文件', icon: 'none' });
    return;
  }
  // 如果已在播放，暂停
  if (audioCtx.value && isPlaying.value) {
    audioCtx.value.pause();
    isPlaying.value = false;
    return;
  }
  // 如果已存在实例，先销毁
  if (audioCtx.value) {
    audioCtx.value.destroy();
    audioCtx.value = null;
  }
  // 创建新实例
  audioCtx.value = uni.createInnerAudioContext();
  audioCtx.value.src = audioUrl;
  audioCtx.value.play();
  isPlaying.value = true;
  audioCtx.value.onEnded(() => {
    isPlaying.value = false;
  });
  audioCtx.value.onPause(() => {
    isPlaying.value = false;
  });
  audioCtx.value.onStop(() => {
    isPlaying.value = false;
  });
};

onUnmounted(() => {
  if (audioCtx.value) {
    audioCtx.value.destroy();
    audioCtx.value = null;
  }
});

// 获取服务详情
const getServiceDetailData = async (id) => {
  const res = await getServiceDetail(id);
  if (res.code === 0) {
    detail.value = res.data.detail;
  }
};
</script>

<style lang="scss" scoped>
.service-detail-container {
  background: #f8f8f8;
  min-height: 100vh;
  padding: 24rpx 0 40rpx 0;
  .card {
    background: #fff;
    border-radius: 16rpx;
    margin: 0 24rpx 24rpx 24rpx;
    padding: 0 25rpx;
    box-shadow: 0 2rpx 8rpx rgba(235, 235, 235, 0.10);
  }
  .section {
    margin-bottom: 24rpx;
  }
  .row {
    display: flex;
    align-items: center;
    padding: 28rpx 0;
    border-bottom: 1rpx solid #f2f2f2;
    .label {
      color: #4e5969;
      font-size: 28rpx;
      font-weight: 400;
      width: 220rpx;
    }
    .value {
      color: #1d2129;
      font-size: 28rpx;
      flex: 1;
      text-align: right;
      max-width: 400rpx;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    &:last-child {
      border-bottom: none;
    }
  }
  .section-title {
    font-size: 28rpx;
    color: #4e5969;
    font-weight: 500;
    padding: 24rpx 0;
  }
  .section-content {
    font-size: 28rpx;
    padding: 0 0 30rpx;
    word-break: break-all;
    color: #121212;
    line-height: 48rpx;
  }
  .info-label {
    font-size: 26rpx;
    color: #4e5969;
    margin: 16rpx 0 8rpx 0;
    padding-left: 32rpx;
  }
  .media-audio {
    width: 152rpx;
    height: 152rpx;
    border-radius: 8rpx;
    background: #f8f8f8;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    margin-left: 32rpx;
  }
  .media-cover {
    width: 152rpx;
    height: 152rpx;
    border-radius: 8rpx;
    background: #f8f8f8;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-left: 32rpx;
    image {
      width: 100%;
      height: 100%;
    }
  }
  .media-video {
    width: auto;
    border-radius: 8rpx;
    background: #f5f5f5;
    margin-left: 32rpx;
    video {
      width: 100%;
      height: 100%;
    }
  }
  .feedback-row {
    display: flex;
    justify-content: space-between;
    border-bottom: 1rpx solid #f2f2f2;
    padding: 32rpx 0;
    .feedback-user {
      display: flex;
      align-items: center;
      .avatar {
        width: 48rpx;
        height: 48rpx;
        border-radius: 50%;
        margin-right: 12rpx;
      }
      .name {
        font-size: 26rpx;
        color: #1d2129;
      }
    }
    .feedback-time {
      font-size: 24rpx;
      color: #999;
    }
  }
}
</style>
