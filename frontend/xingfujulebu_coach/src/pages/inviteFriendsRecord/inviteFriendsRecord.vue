<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-17 18:01:07
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-06-25 20:36:14
 * @FilePath: /xingfujulebu_app/src/pages/users/inviteFriendsRecord/inviteFriendsRecord.vue
 * @Description: 邀请记录页面
-->

<template>
  <view class="invite-record-page">
    <!-- 邀请统计信息 -->
    <view class="invite-summary">
      <text class="invite-summary-title">邀请共计</text>
      <view class="summary-content">
        <!-- 一级邀请 -->
        <view class="level-row">
          <view class="level-left">
            <text class="level-name">1级共计：</text>
            <text class="level-count">{{ InviteData.level1?.count }}</text>
            <text class="level-unit">人</text>
          </view>
          <view class="level-right">
            <text class="reward-text">获得奖励：</text>
            <text class="reward-amount">{{ formatFenToYuan(InviteData.level1?.amount) }}</text>
            <text class="reward-unit">幸福豆</text>
          </view>
        </view>

        <!-- 二级邀请 -->
        <view class="level-row">
          <view class="level-left">
            <text class="level-name">2级共计：</text>
            <text class="level-count">{{ InviteData.level2?.count }}</text>
            <text class="level-unit">人</text>
          </view>
          <view class="level-right">
            <text class="reward-text">获得奖励：</text>
            <text class="reward-amount">{{ formatFenToYuan(InviteData.level2?.amount) }}</text>
            <text class="reward-unit">幸福豆</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 邀请详情与课程内容切换Tab -->
    <view class="tab-container">
      <view class="tab-header">
        <view class="invite-summary-title">邀请详情</view>
      </view>
      <view class="content">
        <!-- 邀请详情树状结构 -->
        <view class="invite-detail-tree">
          <template v-if="inviteList && inviteList.length">
            <InviteTree :list="inviteList" />
          </template>
          <template v-else>
            <view class="empty-invite">暂无邀请记录</view>
          </template>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getInviteRecord } from '@/api/index';
import { formatFenToYuan } from '@/utils/index'
import InviteTree from '@/components/InviteTree.vue'
const InviteData = ref("")
const inviteList = ref([])

onMounted(() => {
  getInviteRecordData();
});

const getInviteRecordData = async () => {
  const res = await getInviteRecord();
  if (res.code == 0) {
    InviteData.value = res.data
    inviteList.value = res.data.data || []
  }
};
</script>

<style lang="scss" scoped>
.invite-record-page {
  min-height: 100vh;
  background-color: #f5f5f5;

  .invite-summary-title {
    color: #121212;
    font-size: 28rpx;
    font-weight: bold;
    position: relative;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      bottom: 0;
      width: 60rpx;
      height: 10rpx;
      background: linear-gradient(90deg, #fc2642 3%, rgba(252, 64, 64, 0.00) 95%);
      border-radius: 8rpx 2rpx 8rpx 2rpx;
    }
  }

  // 邀请统计信息区域
  .invite-summary {
    background-color: #fff;
    padding: 30rpx;
    margin-bottom: 20rpx;

    .summary-content {
      .level-row {
        display: flex;
        align-items: center;
        padding: 24rpx 0;
        border-bottom: 2rpx solid #f6f6f6;

        .level-left,
        .level-right {
          display: flex;
          align-items: center;
        }

        .level-left {
          margin-right: 50rpx;
        }

        .level-name,
        .reward-text {
          font-size: 28rpx;
          color: #333;
        }

        .level-count,
        .reward-amount {
          font-size: 40rpx;
          font-weight: bold;
          color: #ff2c4c;
          margin: 0 6rpx;
        }

        .level-unit,
        .reward-unit {
          font-size: 28rpx;
          color: #333;
        }
      }

      .level-row:last-child {
        border-bottom: none;
      }
    }
  }

  .tab-container {
    background: #ffffff;
    padding: 24rpx;

    .tab-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 28rpx;
    }

    .content {
      margin-top: 24rpx;
      background: #f9f9f9;
      height: 430rpx;
      border-radius: 12px;
    }
  }

  .invite-detail-tree {
    background: #fafafa;
    border-radius: 16rpx;
    padding: 32rpx 24rpx;
    margin-top: 16rpx;
    min-height: 200rpx;

    .invite-tree-item {
      position: relative;
      margin-bottom: 18rpx;
      color: #5c6370;
      font-size: 30rpx;

      .invite-tree-info {
        display: flex;
        align-items: center;
        gap: 32rpx;

        .invite-tree-name {
          color: #3a3a3a;
          font-size: 30rpx;
          font-weight: 500;
        }

        .invite-tree-time {
          color: #b0b0b0;
          font-size: 24rpx;
          margin-left: 16rpx;
        }
      }

      // 层级线条
      &::before {
        content: '';
        display: block;
        position: absolute;
        left: -16rpx;
        top: 0;
        width: 2rpx;
        height: 100%;
        background: #e0e0e0;
        z-index: 0;
      }

      &:first-child::before {
        display: none;
      }
    }

    .empty-invite {
      color: #ccc;
      text-align: center;
      padding: 40rpx 0;
    }
  }
}
</style>
