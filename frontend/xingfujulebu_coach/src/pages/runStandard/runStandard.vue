<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-06-06 17:03:08
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-06-26 16:38:17
 * @FilePath: /xingfujulebu_coach/src/pages/runStandard/runStandard.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <view class="run-standard-container">
    <scroll-view scroll-y :style="{ height: scrollViewHeight + 'px' }">
      <view class="table-header">
        <view class="th">天数</view>
        <view class="th">价格</view>
        <view class="th"></view>
      </view>
      <view v-for="(item, idx) in list" :key="idx" class="table-row">
        <input class="td input" v-model="item.duration" type="number" placeholder="请输入" />
        <input class="td input" v-model="item.wallet" type="number" placeholder="请输入" />
        <view class="td del-btn" v-if="list.length > 1" @click="remove(idx)">
          <u-icon name="trash" color="#222" size="36rpx" />
        </view>
      </view>
      <view class="add-btn" @click="add"><u-icon name="plus" size="36rpx" /> </view>
    </scroll-view>

    <view class="footer-bar">
      <view class="confirm-btn" @click="onConfirm">确定</view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { useUserStore } from '@/store/modules/user';
import { getCoachRunTime, getRunStandard } from '@/api/public';

const userStore = useUserStore();
const list = ref([
  { duration: '', wallet: '' }
]);
const scrollViewHeight = ref(0);

onLoad(() => {
  getCoachRunTimeData();
});

onMounted(() => {
  const systemInfo = uni.getSystemInfoSync();
  const query = uni.createSelectorQuery();
  query.select('.footer-bar').boundingClientRect(data => {
    if (data) {
      scrollViewHeight.value = systemInfo.windowHeight - data.height;
    } else {
      scrollViewHeight.value = systemInfo.windowHeight - 80;
    }
  }).exec();
});

const getCoachRunTimeData = async () => {
  uni.showLoading({ title: '加载中...' });
  const res = await getCoachRunTime(userStore.uid);
  if(res.code === 0) {
    list.value = res.data.res.length > 0 ? res.data.res : [{ duration: '', wallet: '' }];
  }
  uni.hideLoading();
};

const add = () => {
  list.value.push({ duration: '', wallet: '' });
};
const remove = (idx) => {
  if (list.value.length > 1) list.value.splice(idx, 1);
};
const onConfirm = async () => {
  const res = await getRunStandard({
    duration: list.value.map(item => item.duration),
    wallet: list.value.map(item => item.wallet)
  });
  if(res.code === 0) {
    uni.showToast({ title: '保存成功', icon: 'success' });
    uni.navigateBack();
  }
};
</script>

<style lang="scss" scoped>
.run-standard-container {
  min-height: 100vh;
  background: #fff;
  .table-header {
    display: flex;
    align-items: center;
    padding: 24rpx;
    margin-bottom: 12rpx;
    .th {
      flex: 1;
      font-size: 28rpx;
      color: #222;
      font-weight: 500;
    }
    .th:last-child {
      width: 60rpx;
    }
  }
  .table-row {
    display: flex;
    align-items: center;
    padding: 0 24rpx;
    margin-bottom: 18rpx;
    .td {
      flex: 1;
      margin-right: 18rpx;
      &:last-child {
        margin-right: 0;
      }
    }
    .input {
      width: 100%;
      background: #f8f8f8;
      border-radius: 12rpx;
      font-size: 28rpx;
      color: #333;
      padding: 24rpx;
      border: none;
    }
    .del-btn {
      width: 60rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
  }
  .add-btn {
    width: 60rpx;
    height: 60rpx;
    border: 2rpx solid #222;
    border-radius: 12rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 24rpx 0 0 24rpx;
    font-size: 36rpx;
    color: #222;
    background: #fff;
    cursor: pointer;
  }
  .footer-bar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    background: #fff;
    box-shadow: 0 -2rpx 8rpx rgba(235, 235, 235, 0.10);
    padding: 32rpx 24rpx calc(32rpx + env(safe-area-inset-bottom)) 24rpx;
    z-index: 10;
    .confirm-btn {
      width: 100%;
      height: 90rpx;
      background: #fc2642;
      color: #fff;
      font-size: 32rpx;
      border-radius: 16rpx;
      font-weight: 700;
      text-align: center;
      line-height: 90rpx;
    }
  }
}
</style>
