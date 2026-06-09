<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-06-09 19:36:11
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-08-05 15:31:38
 * @FilePath: /xingfujulebu_coach/src/components/groupList/groupList.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <scroll-view 
    scroll-y 
    @scrolltolower="loadMoreGroup"
    class="scroll-view"
    :style="{ height: scrollViewHeight + 'px' }"
  >
    <view class="run-standard-list">
      <view class="run-standard-item" v-for="(item, index) in props.list" :key="index">
        <image class="item-image" src="@/static/images/bg_group.png" mode="aspectFill" @click="goGroupChat(item)"></image>
        <view class="item-status">
          <view class="item-status-item running" v-if="item.status === '正在进行中'">
            <image src="@/static/images/icon-status-1.png" mode="aspectFill"></image>
            <text>进行中</text>
          </view>
          <view class="item-status-item stop" v-if="item.status === '已结束'">
            <image src="@/static/images/icon-status-3.png" mode="aspectFill"></image>
            <text>已结束</text>
          </view>
        </view>
        <view class="item-content">
          <view class="item-info">
            <text>{{ item.group_name }}</text>
            <text>报名人数：{{ item.maxmembercount || 0 }}</text>
          </view>
          <text class="item-bl">男{{ item.maxman || 0 }} ｜ 女{{ item.maxwoman || 0 }}</text>
          <text class="item-time">直播开始时间:{{ item.start_time }}</text>
          <view class="item-btn" v-if="item.status !== '已结束'">
            <text @click="modifyGroupName(item)">修改名称</text>
            <text @click="goGroupUser(item.group_id)">人员管理</text>
            <text @click="goMuteGroup(item.group_id)">群内禁言</text>
            <text @click="GodeleteGroup(item.group_id)">解散</text>
          </view>
        </view>
      </view>
    </view>
    <!-- 加载中 -->
    <view class="loading-more" v-if="props.loading">
      <u-loading-icon></u-loading-icon>
      <text>加载中...</text>
    </view>
    <!-- 没有更多数据 -->
    <view class="no-more" v-if="finished && !props.loading && props.list.length > 0">
      <text>—— 哎呀，已经到底了啊 ——</text>
    </view>
  </scroll-view>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { deleteGroup } from '@/api/index';
import im from '@/libs/im.js'

const props = defineProps({
  list: {
    type: Array,
    default: () => []
  },
  total: {
    type: Number,
    default: 0
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const currentPage = ref(1)
const finished = ref(false)
const scrollViewHeight = ref(0)

// 计算scroll-view高度
const calculateScrollViewHeight = () => {
  const systemInfo = uni.getSystemInfoSync();
  const windowHeight = systemInfo.windowHeight;
  // 减去其他元素的高度（头部、tab等）
  scrollViewHeight.value = windowHeight - 200; // 根据实际布局调整这个值
};

// 监听父组件传入的数据
watch(() => props.list, (newVal) => {
  if (newVal && newVal.length > 0) {
    finished.value = newVal.length >= props.total
  }
}, { immediate: true, deep: true })

const emit = defineEmits(['loadMore', 'refresh']);

const loadMoreGroup = () => {
  if (props.loading || finished.value) return;
  currentPage.value++;
  emit('loadMore', currentPage.value);
};

onMounted(() => {
  calculateScrollViewHeight();
});

// 群内禁言
const goMuteGroup = (group_id) => {
  uni.navigateTo({
    url: '/pages/muteGroup/muteGroup?group_id=' + group_id
  })
}

// 人员管理
const goGroupUser = (group_id) => {
  uni.navigateTo({
    url: '/pages/groupUser/groupUser?group_id=' + group_id
  })
}

const goGroupChat = (item) => {
  uni.navigateTo({
    url: '/pages/groupChat/groupChat?groupObj=' + JSON.stringify(item)
  })
}

// 修改群名称
const modifyGroupName = (item) => {
  uni.navigateTo({
    url: '/pages/modifyGroupName/modifyGroupName?group_id=' + item.group_id + '&group_name=' + item.group_name
  })
}

// 解散群
const GodeleteGroup = async (group_id) => {
  uni.showModal({
    title: '提示',
    content: '确定要解散该群吗？',
    success: async (res) => {
      if (res.confirm) {
        const IM_res = await im.dismissGroup(group_id)
        console.log(IM_res);
        if (IM_res.code === 0) {
          const app_res = await deleteGroup({
            group_id: group_id
          })
          if (app_res.code === 0) {
            uni.showToast({ title: '解散成功', icon: 'success' })
            emit('refresh')
          } else {
            uni.showToast({ title: '解散失败', icon: 'none' })
          }
        } else {
          uni.showToast({ title: '解散失败', icon: 'none' })
        }
      }
    }
  })
}

</script>

<style lang="scss" scoped>
.scroll-view {
  flex: 1;
  overflow: hidden;
}

.run-standard-list {
  padding: 24rpx;
  position: relative;

  .run-standard-item {
    position: relative;
    background-color: #fff;
    border-radius: 16rpx;
    box-shadow: 0px 6rpx 20rpx 0rpx rgba(235, 235, 235, 0.50);
    margin-bottom: 30rpx;

    .item-image {
      width: 100%;
      height: 260rpx;
      border-radius: 12rpx;
      background-color: #F9F9F9;
    }

    .item-status {
      position: absolute;
      top: 24rpx;
      left: 24rpx;

      .item-status-item {
        display: flex;
        align-items: center;
        margin-bottom: 16rpx;
        border-radius: 22rpx;
        padding: 8rpx 16rpx;
        color: #fff;
        font-size: 20rpx;
        font-weight: 700;

        image {
          width: 28rpx;
          height: 28rpx;
          margin-right: 8rpx;
        }
      }

      .running {
        background: #47b89a;
      }

      .start {
        background: #1daee4;
      }

      .stop {
        background: #f92d47;
      }
    }

    .item-content {
      background: #ffffff;
      border-radius: 12rpx;
      padding: 22rpx;

      .item-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16rpx;

        text:nth-child(1) {
          font-size: 24rpx;
          color: #1d2129;
        }

        text:nth-child(2) {
          font-size: 24rpx;
          color: #4e5969;
        }
      }

      .item-bl {
        display: block;
        color: #1749f1;
        font-size: 24rpx;
        margin-bottom: 16rpx;
      }

      .item-time {
        color: #4e5969;
        font-size: 24rpx;
      }

      .item-btn {
        display: flex;
        align-items: center;
        margin-top: 28rpx;
        gap: 24rpx;

        text:nth-child(1),
        text:nth-child(2),
        text:nth-child(3) {
          width: 128rpx;
          color: #f92d47;
          font-size: 24rpx;
          border: 2rpx solid #f92d47;
          border-radius: 4rpx;
          padding: 8rpx 16rpx;
          text-align: center;
        }

        text:nth-child(4) {
          text-align: center;
          width: 128rpx;
          color: #ffffff;
          font-size: 24rpx;
          background: #f92d47;
          border-radius: 4rpx;
          padding: 8rpx 16rpx;
        }
      }
    }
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
</style>
