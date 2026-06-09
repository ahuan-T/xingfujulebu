<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-06-04 10:17:00
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-08-20 13:32:29
 * @FilePath: /xingfujulebu_coach/src/pages/serviceReply/serviceReply.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <view class="service-reply-container">
    <!-- 基本信息 -->
    <view class="section card">
      <view class="row">
        <view class="label">姓名</view>
        <view class="value">{{ detail.nickname }}</view>
      </view>
      <view class="row">
        <view class="label">地区、地址信息</view>
        <view class="value">{{ detail.city }}.{{ detail.address }}</view>
      </view>
      <view class="row">
        <view class="label">性别</view>
        <view class="value">{{ detail.gender == 1 ? "男" : "女" }}</view>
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
        <view class="value">{{ detail.phone || "--" }}</view>
      </view>
      <view class="row">
        <view class="label">邮箱</view>
        <view class="value">{{ detail.email || "--" }}</view>
      </view>
      <view class="row">
        <view class="label">微信</view>
        <view class="value">{{ detail.wechat || "--" }}</view>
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
          <view class="media-content">
            <video
              class="media-video"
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
          <view
            class="media-content"
            style="
              display: flex;
              gap: 16rpx;
              flex-wrap: nowrap;
              overflow-x: auto;
            "
          >
            <image
              class="media-thumbnail"
              v-for="(item, index) in detail.cover"
              :key="index"
              :src="item"
              mode="aspectFill"
              @click="previewImage(index)"
              style="
                width: 200rpx;
                height: 200rpx;
                border-radius: 12rpx;
                background: #f9f9f9;
              "
            />
          </view>
        </view>
        <view v-if="detail.sound && detail.sound.length > 0">
          <view class="info-label">录音文件</view>
          <view class="media-audio" @click="playAudio(detail.sound[0])">
            <u-icon name="mic" size="36" color="#FC2642" />
            <text>{{ isPlaying ? "暂停" : "播放" }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 婚姻评估报告 -->
    <view class="section card">
      <view class="section-title">婚姻评估报告</view>
      <view class="section-content">
        <view class="pdf-row">
          <text>{{ detail.reportName }}</text>
        </view>
        <view class="pdf-actions">
          <button class="pdf-btn" @click="downloadReport">下载模版</button>
          <button class="pdf-btn primary" @click="uploadReport">上传报告</button>
        </view>

        <!-- 已上传文件列表 -->
        <view class="uploaded-files" v-if="pdfFileList.length > 0">
          <view
            class="file-item"
            v-for="(file, index) in pdfFileList"
            :key="index"
          >
            <text class="file-name">{{ file.name }}</text>
            <text class="delete-btn" @click="deletePdf(index)">×</text>
          </view>
        </view>
      </view>
    </view>

    <xe-upload
      ref="uploadRef"
      :options="uploadConfig"
      @callback="handleUploadCallback"
    />

    <!-- 线下沟通后回复 -->
    <view class="section card">
      <view class="section-title">线下沟通后回复</view>
      <textarea
        class="reply-textarea"
        v-model="formData.reply"
        placeholder="请输入"
      />
      <view class="reward-tip"
        >本单回复将获得
        <text class="reward"
          >{{ formatFenToYuan(detail.income) }} 幸福豆</text
        ></view
      >
    </view>

    <!-- 底部保存按钮 -->
    <view class="footer-bar">
      <view class="save-btn" @click="onSave">保存</view>
    </view>
  </view>
</template>

<script setup>
import { onLoad } from "@dcloudio/uni-app";
import { ref, onMounted } from "vue";
import { getDownloadTemplate } from "@/api/index";
import { getServiceDetail, submitServiceReply } from "@/api/public";
import { formatFenToYuan } from "@/utils/index";
import xeUpload from "@/components/xe-upload/xe-upload";

import appConfig from "@/config/app";
import { useUserStore } from "@/store/modules/user";

const userStore = useUserStore();
const uploadRef = ref(null);
const detail = ref({
  nickname: "",
  address: "",
  gender: "",
  phone: "",
  email: "",
  wechat: "",
  problem: "",
  video: [],
  cover: [],
  sound: [],
  reportName: "",
  income: 0,
});

const audioCtx = ref(null);
const isPlaying = ref(false);
const Did = ref("");

const formData = ref({
  report: "",
  reply: "1.\n2.\n3.",
});

const pdfFileList = ref([]);

// 上传配置
const uploadConfig = {
  url: appConfig.HTTP_REQUEST_URL + "/api/uploader",
  name: "file",
  header: {
    Authorization: "Bearer " + userStore.token,
  }
};

onLoad((options) => {
  if (options && options.id) {
    Did.value = options.id;
    getServiceDetailData(Did.value);
  } else {
    uni.showToast({ title: "参数错误", icon: "none" });
    setTimeout(() => {
      uni.navigateBack();
    }, 1500);
  }
});

// 预览图片
const previewImage = (index) => {
  uni.previewImage({
    urls: detail.value.cover,
    current: index,
  });
};

const playAudio = (audioUrl) => {
  if (!audioUrl) {
    uni.showToast({ title: "无音频文件", icon: "none" });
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

const downloadReport = async () => {
  const app_res = await getDownloadTemplate();
  if (app_res.code == 0) {
    const url = app_res.data;
    uni.downloadFile({
      url,
      success: (res) => {
        // 下载成功后，打开文件
        uni.openDocument({
          filePath: res.tempFilePath,
          success: () => {
            console.log("文件打开成功");
          },
          fail: (err) => {
            console.log("文件打开失败:", err);
          },
        });
      },
      fail: (err) => {
        console.log(err);
      },
    });
  } else {
    uni.showToast({ title: app_res.msg || "下载模版失败", icon: "none" });
  }
};

// 保存回复
const onSave = async () => {
  if (!formData.value.reply) {
    uni.showToast({ title: "请输入回复内容", icon: "none" });
    return;
  }

  // 检查是否上传了报告
  if (!formData.value.report) {
    uni.showToast({ title: "请上传婚姻评估报告", icon: "none" });
    return;
  }

  try {
    uni.showLoading({ title: "保存中..." });
    const res = await submitServiceReply(Did.value, formData.value);
    uni.hideLoading();

    if (res.code === 0) {
      uni.showToast({ title: "保存成功", icon: "success" });
      setTimeout(() => {
        uni.navigateBack();
      }, 1500);
    } else {
      uni.showToast({ title: res.msg || "保存失败", icon: "none" });
    }
  } catch (error) {
    uni.hideLoading();
    console.error("保存失败:", error);
    uni.showToast({ title: "保存失败", icon: "none" });
  }
};

const handleUploadCallback = (res) => {
  console.log('3333',res);
  if(res.type === 'onprogress'){
    console.log('onprogress',res);
  }
  if(res.type === 'success'){
    formData.value.report = res.data[0].response.data.path;
    pdfFileList.value = res.data;
  }
  if(res.type === 'warning'){

  }
  if(res.type === 'choose'){

  }
};

// 上传报告
const uploadReport = () => {
  uploadRef.value.upload("file", {});
};

const deletePdf = (index = 0) => {
  formData.value.report = "";
  pdfFileList.value.splice(index, 1);
};

// 获取服务详情
const getServiceDetailData = async (id) => {
  try {
    uni.showLoading({ title: "加载中..." });
    const res = await getServiceDetail(id);
    uni.hideLoading();
    if (res.code === 0 && res.data && res.data.detail) {
      detail.value = res.data.detail;

      // 调试音频数据
      if (detail.value.sound && detail.value.sound.length > 0) {
        console.log("音频文件列表:", detail.value.sound);
        detail.value.sound.forEach((audioUrl, index) => {
          console.log(`音频 ${index + 1}:`, audioUrl);
        });
      }
    } else {
      uni.showToast({ title: res.msg || "获取详情失败", icon: "none" });
    }
  } catch (error) {
    uni.hideLoading();
    console.error("获取服务详情失败:", error);
    uni.showToast({ title: "获取详情失败", icon: "none" });
  }
};
</script>

<style lang="scss" scoped>
.service-reply-container {
  background: #f8f8f8;
  min-height: 100vh;
  padding: 24rpx 0 120rpx 0;
  .card {
    background: #fff;
    border-radius: 16rpx;
    margin: 0 24rpx 24rpx 24rpx;
    padding: 0 25rpx;
    box-shadow: 0 2rpx 8rpx rgba(235, 235, 235, 0.1);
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
    color: #121212;
    line-height: 48rpx;
    word-break: break-all;
  }
  .info-label {
    font-size: 26rpx;
    color: #4e5969;
    margin: 16rpx 0 8rpx 0;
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
  .media-content {
    .audio {
      display: flex;
      flex-direction: column;
      .audio-item {
        display: flex;
      }
    }
  }

  .audio-container {
    width: 100%;
    margin-bottom: 12rpx;
  }

  .audio-player {
    width: 100%;
    height: 80rpx;
    border-radius: 8rpx;
    background: #f8f8f8;
  }
  .media-sound {
    display: flex;
    flex-direction: column;
    .audio-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 152rpx;
      height: 152rpx;
      background: #f8f8f8;
      border-radius: 8rpx;
    }
  }
  .media-list {
    display: flex;
    flex-wrap: wrap;
    gap: 16rpx;
    padding: 0 0 16rpx 0;
    .media-image {
      width: 180rpx;
      height: 120rpx;
      border-radius: 8rpx;
      background: #f5f5f5;
    }
    .media-video {
      width: 100%;
      min-width: 0;
      height: 240rpx;
      border-radius: 8rpx;
      background: #f5f5f5;
      object-fit: cover;
      display: block;
    }
    .audio-item {
      display: flex;
      align-items: center;
      .audio-btn {
        margin-left: 12rpx;
        font-size: 26rpx;
        color: #fc2642;
        background: #fff0f2;
        border-radius: 8rpx;
        border: 1rpx solid #fc2642;
        padding: 8rpx 24rpx;
      }
    }
  }
  .pdf-row {
    font-size: 28rpx;
    color: #1d2129;
    margin-bottom: 18rpx;
  }
  .pdf-actions {
    display: flex;
    gap: 18rpx;
    margin-bottom: 10rpx;
    .pdf-btn {
      font-size: 26rpx;
      color: #fc2642;
      background: #fff0f2;
      border-radius: 8rpx;
      border: 1rpx solid #fc2642;
      padding: 8rpx 24rpx;
      &.primary {
        background: #fc2642;
        color: #fff;
        border: none;
      }
    }
  }
  .reply-textarea {
    width: auto;
    min-height: 120rpx;
    background: #f8f8f8;
    border-radius: 12rpx;
    border: none;
    font-size: 28rpx;
    padding: 24rpx;
    margin-bottom: 18rpx;
    resize: none;
  }
  .reward-tip {
    color: #fc2642;
    font-size: 26rpx;
    padding-bottom: 24rpx;
    .reward {
      font-weight: 700;
    }
  }
  .footer-bar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    background: #fff;
    box-shadow: 0 -2rpx 8rpx rgba(235, 235, 235, 0.1);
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
  .upload-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 152rpx;
    height: 152rpx;
    background: #f8f8f8;
    border-radius: 8rpx;
  }

  .upload-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }

  .pdf-upload {
    display: inline-block;
  }

  .audio-upload-btn {
    width: 152rpx;
    height: 152rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .uploaded-files {
    margin-top: 20rpx;

    .file-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16rpx 20rpx;
      background: #f8f8f8;
      border-radius: 8rpx;
      margin-bottom: 12rpx;

      .file-name {
        flex: 1;
        font-size: 26rpx;
        color: #333;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .delete-btn {
        color: #fc2642;
        font-size: 32rpx;
        font-weight: bold;
        padding: 0 10rpx;
        cursor: pointer;
      }
    }
  }
}
</style>
