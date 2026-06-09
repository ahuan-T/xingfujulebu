<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-08-05 15:31:30
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-08-05 16:35:07
 * @FilePath: /xingfujulebu_coach/src/pages/muteGroup/muteGroup.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <view class="container">
    <view class="header">
      <text class="title">群禁言名单</text>
      <button class="mute-all-btn" @click="toggleAllMute">
        {{ allMuted ? '解除全员禁言' : '全员禁言' }}
      </button>
    </view>
    <view v-if="muteMemberList.length === 0" class="empty">
      <view class="add-btn" @click="showAddUser = true">
        <text class="plus">+</text>
        <text>添加禁言成员</text>
      </view>
    </view>
    <view v-else>
      <view class="member-list">
        <view v-for="member in muteMemberList" :key="member.userID" class="member-item">
          <text>{{ member.nick }}</text>
          <button class="remove-btn" @click="removeMember(member.userID)">移除</button>
        </view>
        <view class="add-btn" @click="showAddUser = true">
          <text class="plus">+</text>
          <text>添加禁言成员</text>
        </view>
      </view>
    </view>
    <!-- u-popup 选择成员弹窗 -->
    <u-popup :show="showAddUser" mode="bottom" @close="showAddUser = false">
      <view class="add-user-popup">
        <view class="popup-header">
          <text class="title">选择禁言成员</text>
          <text class="close" @click="showAddUser = false">关闭</text>
        </view>
        <scroll-view scroll-y class="user-list">
          <view class="user-item" v-for="item in memberList" :key="item.userID"
            :class="{ selected: selectedUserId === item.userID }" @click="selectUser(item.userID)">
            <image class="avatar" :src="item.avatar" mode="aspectFill"></image>
            <view class="info">
              <text class="name">{{ item.nick }}</text>
            </view>
            <view class="check" v-if="selectedUserId === item.userID">
              <u-icon name="checkmark" color="#FC2642" size="32rpx"></u-icon>
            </view>
          </view>
        </scroll-view>
        <view class="popup-footer">
          <button class="confirm-btn" @click="confirmMute">确定禁言</button>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import im from '@/libs/im';

const mutedList = ref([]);
const allMuted = ref(false);
const groupID = ref('');
const memberList = ref([]);
const muteMemberList = ref([]);
const showAddUser = ref(false);
const selectedUserId = ref(null);

onLoad(options => {
  if(options.group_id) {
    groupID.value = options.group_id;
    getGroupMemberList();
    getMuteMemberList();
  }
});

function selectUser(id) {
  selectedUserId.value = id;
}

function confirmMute() {
  if (!selectedUserId.value) {
    uni.showToast({ title: '请选择成员', icon: 'none' });
    return;
  }
  im.muteGroupMember(groupID.value, selectedUserId.value, 60 * 60 * 24 * 365) // 禁言一年
    .then(() => {
      uni.showToast({ title: '已禁言', icon: 'none' });
      showAddUser.value = false;
      selectedUserId.value = null;
      getMuteMemberList();
    });
}

// 添加禁言成员
function openAddMember() {
  // 弹出 ActionSheet 选择成员
  if (memberList.value.length === 0) {
    uni.showToast({ title: '暂无可选成员', icon: 'none' });
    return;
  }
  const options = memberList.value.map(m => m.name || m.nickname || m.userID || m.id);
  uni.showActionSheet({
    itemList: options,
    success: function (res) {
      const selectedMember = memberList.value[res.tapIndex];
      // 调用禁言接口（假设 im.muteGroupMember）
      im.muteGroupMember(groupID.value, selectedMember.id, 60 * 60 * 24) // 禁言一天
        .then(() => {
          uni.showToast({ title: `已禁言${selectedMember.name || selectedMember.nickname}`, icon: 'none' });
          getGroupMemberList(); // 刷新列表
        });
    },
    fail: function (err) {
      // 用户取消
    }
  });
}

// 获取群成员列表
function getGroupMemberList() {
  im.getGroupMemberList(groupID.value, 0, 100, 'Member').then(res => {
    console.log(res);
    // 获取群成员列表
    memberList.value = res.data.memberList;
  });
}

// 获取禁言群成员
function getMuteMemberList() {
  im.getGroupMemberList(groupID.value, 0, 100).then(res => {
    const muteList = [];
    for (let groupMember of res.data.memberList) {
      if (groupMember.muteUntil * 1000 > Date.now()) {
        muteList.push(groupMember);
      }
    }
    muteMemberList.value = muteList; // 关键：赋值给响应式变量
  });
}
// 移除禁言成员
function removeMember(userID) {
  im.muteGroupMember(groupID.value, userID, 0).then(res => {
    muteMemberList.value = muteMemberList.value.filter(m => m.userID !== userID);
  });
}

// 全员禁言/解除
function toggleAllMute() {
  allMuted.value = !allMuted.value;
  im.imResponse(groupID.value, allMuted.value).then(res => {
    uni.showToast({ title: allMuted.value ? '已全员禁言' : '已解除全员禁言', icon: 'none' });
  });
}
</script>

<style scoped>
.container { padding: 24rpx; }
.header { display: flex; justify-content: space-between; align-items: center; }
.title { font-size: 32rpx; font-weight: bold; }
.mute-all-btn { font-size: 24rpx; }
.empty, .add-btn { display: flex; align-items: center; margin-top: 40rpx; }
.plus { font-size: 40rpx; margin-right: 10rpx; }
.member-list { margin-top: 24rpx; }
.member-item { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16rpx; }
.remove-btn { color: #f44336; }
.add-user-popup { background: #fff; border-radius: 16rpx 16rpx 0 0; padding: 24rpx; }
.popup-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16rpx; }
.user-list { max-height: 500rpx; }
.user-item { display: flex; align-items: center; padding: 16rpx 0; border-bottom: 1px solid #f2f2f2; }
.user-item.selected { background: #f5f5f5; }
.avatar { width: 64rpx; height: 64rpx; border-radius: 50%; margin-right: 16rpx; }
.info { flex: 1; }
.name { font-size: 28rpx; }
.check { margin-left: 8rpx; }
.popup-footer { margin-top: 16rpx; }
.confirm-btn { width: 100%; background: #FC2642; color: #fff; border-radius: 8rpx; padding: 20rpx 0; font-size: 30rpx; }
.close { color: #999; font-size: 28rpx; }
</style>
