<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-06-10 10:06:52
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-23 18:04:39
 * @FilePath: /xingfujulebu_coach/src/pages/groupUser/groupUser.vue
 * @Description: 群人员管理页面
-->
<template>
  <view class="group-user-container">
    <view class="header">
      <view class="title">群成员管理</view>
      <view class="add-btn" @click="showAddUserPopup">
        <text>添加成员</text>
      </view>
    </view>

    <scroll-view scroll-y :style="{ height: scrollViewHeight + 'px' }">
      <view class="member-list">
        <view class="member-item" v-for="(item, index) in memberList" :key="index">
          <image class="avatar" :src="item.avatar || '/static/images/default-avatar.png'" mode="aspectFill"></image>
          <view class="info">
            <text class="name">{{ item.nick }}</text>
            <text class="role">({{ item.role === 'Owner' ? '群主' : '成员' }})</text>
          </view>
        </view>
        <!-- 加载中 -->
        <view class="loading-more" v-if="loading">
          <u-loading-icon></u-loading-icon>
          <text>加载中...</text>
        </view>
        <!-- 没有更多数据 -->
        <view class="no-more" v-if="finished && !loading && memberList.length > 0">
          <text>—— 哎呀，已经到底了啊 ——</text>
        </view>
      </view>
    </scroll-view>

    <!-- 添加成员弹窗 -->
    <u-popup :show="showAddUser" mode="bottom" @close="showAddUser = false">
      <view class="add-user-popup">
        <view class="popup-header">
          <text class="title">添加群成员</text>
          <text class="close" @click="showAddUser = false">关闭</text>
        </view>
        <scroll-view scroll-y class="user-list">
          <view class="user-item" v-for="(item, index) in userList" :key="index"
            :class="{ selected: selectedUsers.includes(item.user_id.toString()) }" @click="toggleUser(item.user_id)">
            <image class="avatar" :src="item.avatar || '/static/images/default-avatar.png'" mode="aspectFill"></image>
            <view class="info">
              <text class="name">{{ item.nickname }}</text>
            </view>
            <view class="check" v-if="selectedUsers.includes(item.user_id.toString())">
              <u-icon name="checkmark" color="#FC2642" size="32rpx"></u-icon>
            </view>
          </view>
        </scroll-view>
        <view class="popup-footer">
          <button class="confirm-btn" @click="addMembers">确定添加</button>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getPartnerUserList, addGroupMember } from '@/api/index';
import im from '@/libs/im.js';
import { onLoad } from '@dcloudio/uni-app';

const groupId = ref('');
const memberList = ref([]);
const userList = ref([]);
const selectedUsers = ref([]);
const showAddUser = ref(false);
const loading = ref(false);
const finished = ref(false);
const currentPage = ref(0);
const scrollViewHeight = ref(0);

// 计算scroll-view高度
const calculateScrollViewHeight = () => {
  const systemInfo = uni.getSystemInfoSync();
  const windowHeight = systemInfo.windowHeight;
  scrollViewHeight.value = windowHeight - 100; // 减去头部高度
};

// 获取群成员列表
const getMemberList = async () => {
  loading.value = true;
  const IM_res = await im.getGroupMemberList(groupId.value, currentPage.value, 200);
  if(IM_res.code === 0) {
    memberList.value = IM_res.data.memberList;
  }
  loading.value = false;
};

// 获取可添加的用户列表
const getUserList = async () => {
  const res = await getPartnerUserList();
  if (res.code === 0) {
    userList.value = res.data.list;
  }
};

// 显示添加成员弹窗
const showAddUserPopup = () => {
  showAddUser.value = true;
  getUserList();
};

// 切换选中用户
const toggleUser = (userId) => {
  const index = selectedUsers.value.indexOf(userId.toString());
  if (index > -1) {
    selectedUsers.value.splice(index, 1);
  } else {
    selectedUsers.value.push(userId.toString());
  }
};

// 添加群成员
const addMembers = async () => {
  if (selectedUsers.value.length === 0) {
    uni.showToast({ title: '请选择要添加的成员', icon: 'none' });
    return;
  }
  console.log(groupId.value, selectedUsers.value);
  const IM_res = await im.addGroupMember(groupId.value, selectedUsers.value);
  console.log(IM_res);
  if (IM_res.code === 0) {
    await addGroupMember({
      group_id: groupId.value,
      uids: selectedUsers.value
    })
    uni.showToast({ title: '添加成功', icon: 'success' });
    showAddUser.value = false;
    selectedUsers.value = [];
    getMemberList();
  } else {
    uni.showToast({ title: IM_res.message || '添加失败', icon: 'none' });
  }
};

onLoad((options) => {
  if(options.group_id) {
    groupId.value = options.group_id;
    calculateScrollViewHeight();
    getMemberList();
  }
});

</script>

<style lang="scss" scoped>
.group-user-container {
  min-height: 100vh;
  background: #f8f8f8;

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx;
    background: #fff;

    .title {
      font-size: 32rpx;
      font-weight: bold;
    }

    .add-btn {
      background: #FC2642;
      border-radius: 32rpx;
      padding: 12rpx 32rpx;

      text {
        color: #fff;
        font-size: 28rpx;
      }
    }
  }

  .member-list {
    padding: 24rpx;

    .member-item {
      display: flex;
      align-items: center;
      padding: 24rpx;
      background: #fff;
      border-radius: 12rpx;
      margin-bottom: 24rpx;

      .avatar {
        width: 80rpx;
        height: 80rpx;
        border-radius: 50%;
      }

      .info {
        flex: 1;
        margin-left: 24rpx;

        .name {
          font-size: 28rpx;
          color: #333;
          margin-bottom: 8rpx;
        }

        .role {
          font-size: 24rpx;
          color: #999;
        }
      }

      .actions {
        .remove-btn {
          color: #FC2642;
          font-size: 28rpx;
        }
      }
    }
  }

  .add-user-popup {
    background: #fff;
    border-radius: 24rpx 24rpx 0 0;
    padding: 32rpx;

    .popup-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 32rpx;

      .title {
        font-size: 32rpx;
        font-weight: bold;
      }

      .close {
        color: #999;
        font-size: 28rpx;
      }
    }

    .user-list {
      max-height: 800rpx;

      .user-item {
        display: flex;
        align-items: center;
        padding: 24rpx;
        border-bottom: 1rpx solid #f5f5f5;

        &.selected {
          background: #fff5f6;
        }

        .avatar {
          width: 80rpx;
          height: 80rpx;
          border-radius: 50%;
        }

        .info {
          flex: 1;
          margin-left: 24rpx;

          .name {
            font-size: 28rpx;
            color: #333;
            margin-bottom: 8rpx;
          }

          .gender {
            font-size: 24rpx;
            color: #999;
          }
        }

        .check {
          width: 40rpx;
          height: 40rpx;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      }
    }

    .popup-footer {
      margin-top: 32rpx;

      .confirm-btn {
        width: 100%;
        height: 88rpx;
        line-height: 88rpx;
        text-align: center;
        background: #FC2642;
        color: #fff;
        font-size: 32rpx;
        border-radius: 44rpx;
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

.no-more {
  text-align: center;
  padding: 30rpx 0;
  margin-bottom: 20rpx;

  text {
    font-size: 24rpx;
    color: #999999;
  }
}
</style>
