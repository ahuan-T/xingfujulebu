<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-07-04 17:04:50
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-28 19:35:52
 * @FilePath: /xingfujulebu_app/src/pages/application/personnelPreview/personnelPreview.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <view class="container">
    <!-- 成员宫格 -->
    <view class="member-grid">
      <view
        v-for="(member, idx) in members"
        :key="idx"
        class="member-item"
      >
        <image class="avatar" :src="member.avatar" />
        <view class="role">{{ member.nick }}</view>
      </view>
    </view>

    <!-- 个人信息弹窗 -->
    <u-popup :show="profileVisible" mode="bottom" @close="closeProfile" :closeable="true" overlay>
      <view class="popup-content">
        <view class="profile-card">
          <view class="profile-main">
            <view class="profile-header">
              <image class="profile-avatar" :src="profileUser.avatar" />
              <view class="profile-main-right">
                <view class="profile-name">
                  <text>{{ profileUser.real_name }}</text>
                </view>
                <view class="profile-info">
                  {{ profileUser.gender == 1 ? '男' : '女' }} | {{ profileUser.age }}岁 | 居住地：{{ getAreaNameByCode(profileUser.province) }}·{{ getAreaNameByCode(profileUser.city) }}
                </view>
              </view>
            </view>
            <view class="profile-desc">{{ profileUser.profile }}</view>
          </view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { getAreaNameByCode } from '@/utils/index';
import im from '@/libs/im';

const members = ref([]);

const profileUser = ref({
  avatar:"https://xingfujulebu.test03.qcw800.com/storage/images/I2FkMylctoy2cjdF8BTHj9NRtNlIWV7F0NA8jkhm.jpg",
  nick:'我是大神',
  gender:'男',
  age:20,
  location:'北京',
  intro:'我是一个大神，我喜欢打篮球，喜欢唱歌，喜欢跳舞，喜欢玩游戏，喜欢旅游，喜欢学习，喜欢工作，喜欢生活，喜欢一切美好的事物。'
});

onLoad((options) => {
  if(options.groupID) {
    getGroupMemberList(options.groupID);
  }
});

// 获取群成员列表
const getGroupMemberList = (groupID) => {
  im.getGroupMemberList(groupID, 0, 100).then(res => {
    console.log(res);
    if(res.code === 0) {
      // 过滤掉role为'Owner'的成员
      members.value = res.data.memberList.filter(m => m.role !== 'Owner');
    } else {
      uni.showToast({
        title: '获取群成员列表失败',
        icon: 'none'
      });
    }
  });
}

const profileVisible = ref(false);

function closeProfile() {
  profileVisible.value = false;
}

</script>

<style scoped lang="scss">
.container {
  background: #fafafa;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.nav-bar {
  height: 88rpx;
  background: #fc2642;
  color: #fff;
  display: flex;
  align-items: center;
  padding: 0 24rpx;
  position: relative;
  .title {
    flex: 1;
    text-align: center;
    font-size: 36rpx;
    font-weight: bold;
  }
}
.member-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  padding: 32rpx 0 0 0;
  .member-item {
    width: 28%;
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 32rpx;
    .avatar {
      width: 114rpx;
      height: 114rpx;
      border-radius: 50%;
      object-fit: cover;
      margin-bottom: 20rpx;
      background: #727070;
    }
    .role {
      font-size: 26rpx;
      color: #222;
      text-align: center;
    }
  }
}
  .popup-content {
    position: relative;
    width: 100vw;
    background: transparent;
    .profile-card {
      background: #fff;
      padding: 82rpx 24rpx 24rpx 24rpx;
      display: flex;
      flex-direction: row;
      align-items: flex-start;
      .profile-main {
        flex: 1;
        .profile-header {
          display: flex;
          .profile-main-right {
            flex: 1;
          }
          .profile-avatar {
            width: 100rpx;
            height: 100rpx;
            border-radius: 50%;
            margin-right: 24rpx;
            object-fit: cover;
            background: #727070;
          }
          .profile-name {
            display: flex;
            justify-content: space-between;
            font-size: 32rpx;
            font-weight: bold;
            margin-bottom: 8rpx;
            .follow-btn {
              border: 1rpx solid #fc2642;
              color: #fc2642;
              background: #fff;
              border-radius: 12rpx;
              font-size: 26rpx;
              padding: 0 24rpx;
              height: 48rpx;
              line-height: 48rpx;
              margin-left: 16rpx;
            }
          }
          .profile-info {
            font-size: 24rpx;
            color: #666;
            margin-bottom: 8rpx;
          }
        }
        .profile-desc {
          font-size: 26rpx;
          color: #444;
          margin-top: 12rpx;
        }
      }
    }
    .profile-footer {
      margin: 32rpx 0 0 0;
      padding: 24rpx;
      display: flex;
      justify-content: center;
      box-shadow: 0px -6rpx 12rpx 0rpx rgba(238,239,241,0.50); 
      .get-contact-btn {
        width: 90vw;
        background: #f5f5f5;
        color: #888;
        border-radius: 12rpx;
        font-size: 28rpx;
        height: 80rpx;
        line-height: 80rpx;
        border: none;
      }
    }
    .close-btn {
      position: absolute;
      right: 32rpx;
      top: 24rpx;
      z-index: 10;
    }
  }
</style>
