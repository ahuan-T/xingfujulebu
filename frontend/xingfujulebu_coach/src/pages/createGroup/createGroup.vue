<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-06-06 14:14:16
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-28 19:50:45
 * @FilePath: /xingfujulebu_coach/src/pages/createGroup/createGroup.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <view class="create-group-container">
    <view class="form-section">
      <view class="form-label">群聊名称</view>
      <input class="form-input" v-model="formData.groupName" placeholder="请输入" />

      <view class="form-label">群人数上限</view>
      <input class="form-input" v-model="formData.maxmembercount" type="number" placeholder="请输入群人数上限" />

      <view class="form-label">性别比例</view>
      <view class="gender-ratio">
        <view class="gender-input">
          <text class="gender-label">男生人数</text>
          <input class="form-input" v-model="formData.maxman" type="number" placeholder="请输入" />
        </view>
        <view class="gender-input">
          <text class="gender-label">女生人数</text>
          <input class="form-input" v-model="formData.maxwoman" type="number" placeholder="请输入" />
        </view>
      </view>
    </view>
    <view class="user-section">
      <view class="user-title">我的用户</view>
      <view class="user-list">
        <view v-for="user in partnerUserList" :key="user.user_id" class="user-item"
          :class="{ selected: formData.selectedUserIds.findIndex(item => item.userID === user.user_id.toString()) > -1 }"
          @click="toggleUser(user.user_id)">
          <image :src="user.avatar" class="user-avatar" />
          <view class="user-nickname">{{ user.nickname }}</view>
          <view v-if="formData.selectedUserIds.findIndex(item => item.userID === user.user_id.toString()) > -1"
            class="user-check">
            <u-icon name="checkmark" color="#FC2642" size="32rpx" />
          </view>
        </view>
      </view>
    </view>
    <view class="footer-bar">
      <view class="confirm-btn" @click="onConfirm">确定</view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { createGroup, getPartnerUserList } from '@/api/index'
import im from '@/libs/im.js'

const formData = ref({
  groupName: '',
  selectedUserIds: [],
  maxman: '',
  maxwoman: '',
  maxmembercount: ''
});

// 合伙人用户列表
const partnerUserList = ref([]);

const toggleUser = (id) => {
  const idx = formData.value.selectedUserIds.findIndex(item => item.userID === id.toString());
  if (idx > -1) {
    formData.value.selectedUserIds.splice(idx, 1);
  } else {
    formData.value.selectedUserIds.push({
      userID: id.toString()
    });
  }
};

// 获取合伙人用户列表
const getPartnerUserListData = async () => {
  const res = await getPartnerUserList();
  if (res.code == 0) {
    partnerUserList.value = res.data.list;
  }
};

// 计算总人数
const totalCount = computed(() => {
  const male = parseInt(formData.value.maxman) || 0;
  const female = parseInt(formData.value.maxwoman) || 0;
  return male + female;
});

// 验证人数限制
const validateMemberCount = () => {
  if (!formData.value.maxmembercount) {
    uni.showToast({ title: '请输入群人数上限', icon: 'none' });
    return false;
  }

  const max = parseInt(formData.value.maxmembercount);
  if (max < 2) {
    uni.showToast({ title: '群人数上限不能小于2', icon: 'none' });
    return false;
  }

  if (max > 2000) {
    uni.showToast({ title: '群人数上限不能超过2000', icon: 'none' });
    return false;
  }

  const total = totalCount.value;
  if (total > max) {
    uni.showToast({ title: '男女人数总和不能超过群人数上限', icon: 'none' });
    return false;
  }

  return true;
};

const onConfirm = async () => {
  if (!formData.value.groupName) {
    uni.showToast({ title: '请输入群聊名称', icon: 'none' });
    return;
  }

  if (!validateMemberCount()) {
    return;
  }

  if (!im.isReady()) {
    uni.showToast({ title: 'IM未就绪，请稍后重试', icon: 'none' });
    return;
  }

  const res = await im.createGroup(formData.value.groupName, formData.value.maxmembercount, formData.value.selectedUserIds);
  if (res.code == 0) {
    const { group } = res.data;
    // 创建群组时添加人数限制信息
    const app_res = await createGroup({
      group_id: group.groupID,
      group_name: group.name,
      maxmembercount: parseInt(formData.value.maxmembercount),
      maxman: parseInt(formData.value.maxman) || 0,
      maxwoman: parseInt(formData.value.maxwoman) || 0,
      uids: formData.value.selectedUserIds.map(item => item.userID)
    });
    if (app_res.code === 0) {
      uni.showToast({ title: '创建成功', icon: 'success' });
      // 发送事件通知 profile 页面刷新列表
      uni.$emit('refreshGroupList');
      setTimeout(() => {
        uni.navigateBack();
      }, 1500);
    } else {
      uni.showToast({ title: app_res.message || '创建失败', icon: 'none' });
    }
  } else {
    uni.showToast({ title: res.message, icon: 'none' });
  }
};

onMounted(() => {
  getPartnerUserListData();
  im.onReady();
  im.onNotReady();
});
</script>

<style lang="scss" scoped>
.create-group-container {
  min-height: 100vh;
  background: #fff;
  display: flex;
  flex-direction: column;

  .form-section {
    margin: 24rpx;

    .form-label {
      font-size: 28rpx;
      color: #1d2129;
      margin-bottom: 12rpx;
      margin-top: 24rpx;
    }

    .form-input {
      background: #f8f8f8;
      border-radius: 12rpx;
      font-size: 28rpx;
      color: #333;
      padding: 24rpx;
      border: none;
      margin-bottom: 0;
    }

    .gender-ratio {
      display: flex;
      gap: 24rpx;

      .gender-input {
        flex: 1;

        .gender-label {
          font-size: 24rpx;
          color: #666;
          margin-bottom: 8rpx;
          display: block;
        }
      }
    }
  }

  .user-section {
    margin: 0 24rpx;

    .user-title {
      font-size: 28rpx;
      color: #1d2129;
      margin-bottom: 18rpx;
    }

    .user-list {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 32rpx 24rpx;

      .user-item {
        width: 120rpx;
        display: flex;
        flex-direction: column;
        align-items: center;
        margin-bottom: 24rpx;
        position: relative;
        cursor: pointer;

        .user-avatar {
          width: 100rpx;
          height: 100rpx;
          border-radius: 50%;
          object-fit: cover;
          background: #eee;
        }

        .user-nickname {
          font-size: 24rpx;
          color: #222;
          margin-top: 12rpx;
        }

        .user-check {
          position: absolute;
          right: 0;
          top: 0;
          background: #fff;
          border-radius: 50%;
          width: 36rpx;
          height: 36rpx;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2rpx 8rpx rgba(235, 235, 235, 0.10);
        }

        &.selected .user-avatar {
          border: 4rpx solid #FC2642;
        }
      }
    }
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
      line-height: 90rpx;
      background: #fc2642;
      color: #fff;
      font-size: 32rpx;
      border-radius: 16rpx;
      font-weight: 700;
      text-align: center;
    }
  }
}
</style>
