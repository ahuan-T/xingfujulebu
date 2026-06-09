<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-06-05 14:55:15
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-08-18 17:47:31
 * @FilePath: /xingfujulebu_coach/src/pages/editInfo/editInfo.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <view class="edit-info-container">
    <!-- 标签页切换 -->
    <up-sticky>
      <view class="Tab-container">
        <u-tabs :list="tabList" @change="changeTab" :current="currentTab" lineWidth="120rpx" lineHeight="6rpx"
          :activeStyle="{ color: '#333333', fontWeight: 'bold' }" :inactiveStyle="{ color: '#666666' }">
        </u-tabs>
      </view>
    </up-sticky>

    <!-- 基本信息 -->
    <scroll-view v-if="currentTab === 0" scroll-y class="content-scroll">
      <view class="form-container">
        <!-- 头像 -->
        <view class="form-item">
          <text class="form-label">头像</text>
          <view class="avatar-box" @click="chooseAvatar">
            <image v-if="form.avatar" :src="form.avatar" class="avatar-image" mode="aspectFill"></image>
            <view v-else class="placeholder-image"></view>
            <u-icon name="arrow-right" color="#CCCCCC" size="32rpx"></u-icon>
          </view>
        </view>

        <!-- 姓名 -->
        <view class="form-item required">
          <text class="form-label">姓名</text>
          <text class="form-input">{{ form.real_name }}</text>
        </view>

        <!-- 年龄 -->
        <view class="form-item required">
          <text class="form-label">年龄</text>
          <text class="form-input">{{ form.age }}</text>
        </view>

        <!-- 性别 -->
        <view class="form-item select-item required">
          <text class="form-label">性别</text>
          <view class="select-box" @click="showGenderPicker">
            <text :class="form.gender ? 'form-value' : 'input-placeholder'">{{ form.gender === 1 ? '男' : '女' || '请选择'
              }}</text>
            <u-icon name="arrow-down" color="#666666" size="28rpx"></u-icon>
          </view>
        </view>

        <!-- 单位名称 -->
        <view class="form-item required">
          <text class="form-label">单位名称</text>
          <input class="form-input" v-model="form.unit" placeholder="请输入" placeholder-class="input-placeholder" />
        </view>
        <!-- 擅长 -->
        <view class="form-item vertical-item required">
          <text class="form-label">擅长</text>
          <view class="textarea-box">
            <up-textarea v-model="form.excel" placeholder="请输入200字以内" placeholder-class="input-placeholder"
              maxlength="200" />
            <view class="word-count">{{ form.excel ? form.excel.length : 0 }}/200</view>
          </view>
        </view>
        <!-- 使命 -->
        <view class="form-item vertical-item required">
          <text class="form-label">使命</text>
          <view class="textarea-box">
            <up-textarea v-model="form.mission" placeholder="请输入200字以内" placeholder-class="input-placeholder"
              maxlength="200" />
            <view class="word-count">{{ form.mission ? form.mission.length : 0 }}/200</view>
          </view>
        </view>
      </view>

      <view class="form-container">
        <!-- 自我介绍 -->
        <view class="form-item vertical-item required">
          <text class="form-label">服务介绍</text>
          <view class="textarea-box">
            <up-textarea v-model="form.introduce" placeholder="请输入200字以内" placeholder-class="input-placeholder"
              maxlength="200" />
            <view class="word-count">{{ form.introduce ? form.introduce.length : 0 }}/200</view>
          </view>
        </view>
      </view>

      <view class="title-container">收费标准</view>
      <view class="form-container">
        <view class="form-item">
          <text class="form-label">问答回复</text>
          <input class="form-input" v-model="form.reply" placeholder="请输入" placeholder-class="input-placeholder" />
          <text class="form-unit">幸福豆/次</text>
        </view>
        <!-- <view class="form-item">
          <text class="form-label">语音回复</text>
          <u-switch class="ml-[30rpx]" v-model="form.is_voice" size="24" activeColor="#f56c6c"></u-switch>
          <input class="form-input" v-model="form.voice" placeholder="请输入" placeholder-class="input-placeholder" />
          <text class="form-unit">幸福豆/45分钟</text>
        </view> -->
      </view>

      <!-- 底部间距 -->
      <view style="height: 150rpx;"></view>
    </scroll-view>

    <scroll-view v-if="currentTab === 1" scroll-y class="content-scroll">
      <view class="form-container">
        <!-- 头像 -->
        <view class="form-item">
          <view class="form-label-box">
            <text class="form-label">服务头像</text>
            <text class="form-label-tip">请上传夫妻双方合照</text>
          </view>
          <view class="avatar-box" @click="chooseAvatar">
            <image v-if="form.p_avatar" :src="form.p_avatar || ''" class="avatar-image" mode="aspectFill"></image>
            <view v-else class="placeholder-image"></view>
            <u-icon name="arrow-right" color="#CCCCCC" size="32rpx"></u-icon>
          </view>
        </view>

        <!-- 姓名 -->
        <view class="form-item required">
          <text class="form-label">姓名</text>
          <input class="form-input" v-model="form.p_real_name" placeholder="请输入"
            placeholder-class="input-placeholder" />
        </view>

        <!-- 年龄 -->
        <view class="form-item required">
          <text class="form-label">年龄</text>
          <input class="form-input" v-model="form.p_age" placeholder="请输入" placeholder-class="input-placeholder"
            type="number" maxlength="3" />
        </view>

        <!-- 性别 -->
        <view class="form-item select-item">
          <text class="form-label">性别</text>
          <view class="select-box" @click="showGenderPicker">
            <text :class="form.p_gender ? 'form-value' : 'input-placeholder'">{{ form.p_gender === 1 ? '男' : '女' ||
              '请选择'
              }}</text>
            <u-icon name="arrow-down" color="#666666" size="28rpx"></u-icon>
          </view>
        </view>
        <!-- 单位名称 -->
        <view class="form-item required">
          <text class="form-label">单位名称</text>
          <input class="form-input" v-model="form.p_unit" placeholder="请输入" placeholder-class="input-placeholder" />
        </view>
      </view>

      <!-- 共同信息 -->
      <view class="title-container">共同信息</view>
      <view class="form-container">
        <!-- 擅长 -->
        <view class="form-item vertical-item">
          <text class="form-label">擅长</text>
          <view class="textarea-box">
            <text class="textarea">{{ form.excel }}</text>
          </view>
        </view>
        <!-- 使命 -->
        <view class="form-item vertical-item">
          <text class="form-label">使命</text>
          <view class="textarea-box">
            <text class="textarea">{{ form.mission }}</text>
          </view>
        </view>
        <!-- 服务介绍 -->
        <view class="form-item vertical-item">
          <text class="form-label">服务介绍</text>
          <view class="textarea-box">
            <text class="textarea">{{ form.introduce }}</text>
          </view>
        </view>
      </view>
      <!-- 底部间距 -->
      <view style="height: 150rpx;"></view>
    </scroll-view>

    <view class="footer-bar">
      <view class="save-btn" @click="onSave">保存</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import appConfig from '@/config/app';
import { useUserStore } from '@/store/modules/user';
import { getUserinfo, editCoupleInfo } from '@/api/public';
import { onLoad } from '@dcloudio/uni-app';
import { formatFenToYuan } from '@/utils/index';

const userStore = useUserStore();
const currentTab = ref(0);
const tabList = ref([
  {
    name: '个人服务',
    value: 1
  },
  {
    name: '夫妻共同服务',
    value: 2
  }
]);

// 表单数据
const form = ref({
  type: 1, // 服务类型 1合伙人2配偶
  avatar: '', // 头像
  real_name: '', // 姓名
  age: '', // 年龄
  gender: '', // 性别
  unit: '', // 单位名称
  excel: '', // 擅长
  mission: '', // 使命
  introduce: '', // 自我介绍
  reply: '', // 幸福豆收费
  is_voice: '', // 是否支持语音回复
  voice: '', // 语音收费
  p_avatar: '', // 配偶头像
  p_real_name: '', // 配偶姓名
  p_age: '', // 配偶年龄
  p_gender: '', // 配偶性别
  p_unit: '', // 配偶单位名称
  // p_excel: '', // 配偶擅长
  // p_mission: '', // 配偶使命
});

// 切换标签
const changeTab = (e) => {
  const { value, index } = e;
  form.value.type = value;
  currentTab.value = index;
};

onLoad(() => {
  form.value.type = 1; // 默认是个人服务
  getUserData();
});

const getUserData = async () => {
  const ress = await getUserinfo()
  if (ress.code === 0) {
    form.value = ress.data.res // 同步数据到userinfo
    form.value.type = 1
    form.value.reply = formatFenToYuan(form.value.reply)
    form.value.voice = formatFenToYuan(form.value.voice)
  }
}

// 选择头像
const chooseAvatar = async () => {
  uni.chooseImage({
    count: 1,
    success: async (res) => {
      uni.showLoading({ title: '上传中...' });
      const avatar = await uploadFile(res.tempFilePaths[0]);
      if (currentTab.value == 0) {
        form.value.avatar = avatar;
      } else {
        form.value.p_avatar = avatar;
      }
      uni.hideLoading();
    }
  });
};

// 上传文件
const uploadFile = async (filePath) => {
  if (!filePath) return '';
  // 如果是网络图片且不是临时文件，直接返回
  if (filePath.startsWith('http') && !filePath.includes('tmp')) {
    return filePath;
  }
  try {
    const res = await uni.uploadFile({
      url: appConfig.HTTP_REQUEST_URL + '/api/uploader',
      filePath,
      name: 'image',
      header: {
        'Authorization': 'Bearer ' + userStore.token
      }
    })
    const data = JSON.parse(res.data);
    if (data.code == 0) {
      return data.data.path;
    }
    throw new Error(data.msg || '上传失败');
  } catch (error) {
    throw error;
  }
}

const onSave = async () => {
  if(form.value.type == 1) {
    // 校验必填项
    if (!form.value.real_name) {
      uni.showToast({ title: '请填写姓名', icon: 'none' });
      return;
    }
    if (!form.value.age) {
      uni.showToast({ title: '请填写年龄', icon: 'none' });
      return;
    }
    if (!form.value.gender) {
      uni.showToast({ title: '请选择性别', icon: 'none' });
      return;
    }
    if (!form.value.unit) {
      uni.showToast({ title: '请填写单位名称', icon: 'none' });
      return;
    }
    if (!form.value.excel) {
      uni.showToast({ title: '请填写擅长', icon: 'none' });
      return;
    }
    if (!form.value.mission) {
      uni.showToast({ title: '请填写使命', icon: 'none' });
      return;
    }
    if (!form.value.introduce) {
      uni.showToast({ title: '请填写服务介绍', icon: 'none' });
      return;
    }
  } else {  
    // 校验必填项
    if (!form.value.p_real_name) {
      uni.showToast({ title: '请填写姓名', icon: 'none' });
      return;
    }
    if (!form.value.p_age) {
      uni.showToast({ title: '请填写年龄', icon: 'none' });
      return;
    }
    if (!form.value.p_gender) {
      uni.showToast({ title: '请选择性别', icon: 'none' });
      return;
    }
    if (!form.value.p_unit) {
      uni.showToast({ title: '请填写单位名称', icon: 'none' });
      return;
    }
  }
  uni.showLoading({ title: '保存中...' });
  form.value.is_voice = form.value.is_voice ? 1 : 0;
  form.value.p_is_voice = form.value.p_is_voice ? 1 : 0;
  const res = await editCoupleInfo(form.value);
  uni.hideLoading();
  if (res.code == 0) {
    uni.showToast({ title: '保存成功', icon: 'success' });
    uni.navigateBack();
  } else {
    uni.showToast({ title: res.msg, icon: 'none' });
  }
};

// 显示性别选择器
const showGenderPicker = () => {
  const genderOptions = ['男', '女'];
  uni.showActionSheet({
    itemList: genderOptions,
    success: (res) => {
      if (currentTab.value == 0) {
        form.value.gender = res.tapIndex + 1;
      } else {
        form.value.p_gender = res.tapIndex + 1;
      }
    }
  });
};
</script>

<style lang="scss" scoped>
.edit-info-container {
  min-height: 100vh;
  background: #fafafa;

  .Tab-container {
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
    background-color: #FFFFFF;
  }

  .title-container {
    font-weight: 500;
    color: #1d2129;
    font-size: 28rpx;
    padding: 20rpx 26rpx;
    font-family: PingFang SC, PingFang SC-Medium;
  }

  // 内容区域
  .content-scroll {
    padding-bottom: 120rpx;
    box-sizing: border-box;

    // 表单容器
    .form-container {
      background-color: #FFFFFF;
      border-radius: 16rpx;
      margin: 20rpx;
      padding: 0 30rpx;
      box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);

      // 表单项
      .form-item {
        display: flex;
        align-items: center;
        min-height: 110rpx;
        border-bottom: 1rpx solid #F5F5F5;
        .form-label-box {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          .form-label {
            font-size: 30rpx;
            color: #333333;
          }
          .form-label-tip {
            font-size: 24rpx;
            color: #c44242;
            margin-top: 10rpx;
          }
        }

        &.required .form-label::before {
          content: "* ";
          color: #FC2642;
        }

        .form-label {
          font-size: 30rpx;
          color: #333333;
          font-weight: 400;
        }

        .form-input {
          flex: 1;
          font-size: 30rpx;
          color: #333333;
          text-align: right;
        }

        .form-value {
          color: #333333;
          font-size: 30rpx;
        }

        .form-unit {
          color: #4e5969;
          font-size: 30rpx;
          margin-left: 28rpx;
        }

        &.select-item {
          .select-box {
            flex: 1;
            display: flex;
            justify-content: flex-end;
            align-items: center;

            text {
              margin-right: 10rpx;
              font-size: 30rpx;
            }
          }
        }

        &.vertical-item {
          flex-direction: column;
          align-items: flex-start;
          padding: 30rpx 0;

          .form-label {
            width: 100%;
            margin-bottom: 20rpx;
          }

          .textarea-box {
            width: 100%;
            position: relative;
            .textarea {
              width: auto;
              height: 200rpx;
              font-size: 30rpx;
              color: #333333;
              padding: 20rpx;
              background-color: #F7F8FA;
              border-radius: 8rpx;
              display: block;
            }

            textarea {
              width: 100%;
              height: 200rpx;
              font-size: 30rpx;
              color: #333333;
              padding: 20rpx;
              background-color: #F7F8FA;
              border-radius: 8rpx;
            }

            .word-count {
              position: absolute;
              right: 10rpx;
              bottom: 10rpx;
              font-size: 26rpx;
              color: #999999;
            }
          }
        }

        &.upload-item {
          flex-direction: column;
          align-items: flex-start;
          padding: 30rpx 0;

          .form-label {
            margin-bottom: 20rpx;
          }
        }

        .avatar-box {
          flex: 1;
          display: flex;
          justify-content: flex-end;
          align-items: center;

          .avatar-image,
          .placeholder-image {
            width: 80rpx;
            height: 80rpx;
            border-radius: 40rpx;
            background-color: #F5F5F5;
            margin-right: 10rpx;
          }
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
    padding: 32rpx 24rpx 32rpx 24rpx;
    z-index: 10;

    .save-btn {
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
