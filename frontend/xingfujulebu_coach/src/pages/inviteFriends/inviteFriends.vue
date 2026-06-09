<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-17 16:30:49
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-06-26 15:23:26
 * @FilePath: /xingfujulebu_app/src/pages/users/inviteFriends/inviteFriends.vue
 * @Description: 邀请好友页面
-->

<template>
  <view class="invite-friends">
    <!-- 返回按钮 -->
    <NavBar title="邀请好友" :isShowBack="true"></NavBar>

    <!-- 背景 -->
    <view class="invite-content">
      <image class="base-map" :src="baseMap" mode="widthFix"></image>
      <view class="qrcode-wrapper">
        <image class="qrcode" :src="qrcode" mode="widthFix"></image>
        <text class="qrcode-tip">扫码加入</text>
      </view>
    </view>

    <!-- 操作标签 -->
    <view class="action-tabs">
      <view class="tab-item" @click="goToRecord">邀请记录</view>
      <view class="tab-item" @click="goToRule">邀请规则</view>
    </view>

    <!-- 底部按钮 -->
    <view class="footer-buttons">
      <view class="btn invite-now" @click="shareToWechat">立即邀请</view>
      <view class="btn generate-poster" @click="generatePoster">生成海报</view>
    </view>

    <!-- 隐藏的Canvas用于绘制海报 -->
    <canvas canvas-id="posterCanvas" id="posterCanvas" type="2d" crossorigin="anonymous" :style="{
      width: canvasSize.width + 'px',
      height: canvasSize.height + 'px',
      position: 'absolute',
      left: '-9999px',
      top: '0',
      zIndex: -1
    }"></canvas>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import NavBar from '@/components/Navbar/Navbar.vue';
import { getInvitePoster } from '@/api/index';

const baseMap = ref('');
const qrcode = ref('');
const posterUrl = ref('');

// 画布尺寸
const canvasSize = ref({
  width: 750,
  height: 1334,
  containerWidth: 300,
  containerHeight: 400
});

// 图片加载状态
const imagesLoaded = ref({
  qrcode: false,
  basemap: false
});

// 海报数据
const posterData = ref({
  qrcode: '',
  basemap: ''
});

// 生成状态
const isGenerating = ref(false);

onMounted(() => {
  getInvitePosterData();
});

// 预加载图片
const preloadImages = () => {
  if (!posterData.value.qrcode || !posterData.value.basemap) {
    uni.showToast({
      title: '海报素材不完整',
      icon: 'none'
    });
    return Promise.reject('海报素材不完整');
  }

  return new Promise((resolve) => {
    let loadedCount = 0;
    const totalImages = 2;
    const imageInfos = {
      qrcode: null,
      basemap: null
    };

    const checkComplete = () => {
      loadedCount++;
      console.log(`已加载 ${loadedCount}/${totalImages} 张图片`);
      if (loadedCount >= totalImages) {
        resolve(imageInfos);
      }
    };

    // 预加载二维码
    uni.downloadFile({
      url: posterData.value.qrcode,
      success: (res) => {
        if (res.statusCode === 200) {
          uni.getImageInfo({
            src: res.tempFilePath,
            success: (imgRes) => {
              posterData.value.qrcode = res.tempFilePath;
              imagesLoaded.value.qrcode = true;
              imageInfos.qrcode = {
                width: imgRes.width,
                height: imgRes.height,
                path: res.tempFilePath
              };
              checkComplete();
            },
            fail: (err) => {
              console.error('二维码信息获取失败:', err);
              checkComplete();
            }
          });
        } else {
          console.error('二维码下载失败:', res);
          checkComplete();
        }
      },
      fail: (err) => {
        console.error('二维码下载失败:', err);
        checkComplete();
      }
    });

    // 预加载背景图
    uni.downloadFile({
      url: posterData.value.basemap,
      success: (res) => {
        if (res.statusCode === 200) {
          uni.getImageInfo({
            src: res.tempFilePath,
            success: (imgRes) => {
              posterData.value.basemap = res.tempFilePath;
              imagesLoaded.value.basemap = true;
              imageInfos.basemap = {
                width: imgRes.width,
                height: imgRes.height,
                path: res.tempFilePath
              };
              checkComplete();
            },
            fail: (err) => {
              checkComplete();
            }
          });
        } else {
          checkComplete();
        }
      },
      fail: (err) => {
        checkComplete();
      }
    });
  });
};

// 生成海报
const ctxgeneratePoster = async () => {
  try {
    // 先预加载图片
    const imageInfos = await preloadImages();

    // 检查图片是否都加载成功
    if (!imagesLoaded.value.qrcode || !imagesLoaded.value.basemap) {
      console.error('图片加载失败，无法生成海报');
      return;
    }

    // 设置生成中状态
    isGenerating.value = true;

    // 直接使用旧的Canvas API
    const ctx = uni.createCanvasContext('posterCanvas');

    // 画布尺寸
    const canvasWidth = canvasSize.value.width;
    const canvasHeight = canvasSize.value.height;

    // 清空画布
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // 绘制背景图
    if (imageInfos && imageInfos.basemap) {
      const bgImg = imageInfos.basemap;
      const aspectRatio = bgImg.width / bgImg.height;
      let drawWidth = canvasWidth;
      let drawHeight = canvasWidth / aspectRatio;

      // 如果高度超出画布，按高度缩放
      if (drawHeight > canvasHeight) {
        drawHeight = canvasHeight;
        drawWidth = canvasHeight * aspectRatio;
      }

      // 居中绘制
      const x = (canvasWidth - drawWidth) / 2;
      const y = (canvasHeight - drawHeight) / 2;

      ctx.drawImage(bgImg.path, x, y, drawWidth, drawHeight);
    }

    // 绘制二维码
    const qrcodeSize = canvasWidth * 0.28; // 二维码大小为画布宽度的28%
    const qrcodeX = (canvasWidth - qrcodeSize) / 2; // 水平居中
    const qrcodeY = canvasHeight * 0.55; // 垂直位置在55%处

    // 绘制二维码白色背景
    ctx.setFillStyle('#ffffff');
    ctx.fillRect(qrcodeX - 10, qrcodeY - 10, qrcodeSize + 20, qrcodeSize + 20);

    // 添加边框
    ctx.setStrokeStyle('#e0e0e0');
    ctx.setLineWidth(1);
    ctx.strokeRect(qrcodeX - 5, qrcodeY - 5, qrcodeSize + 10, qrcodeSize + 10);

    // 绘制二维码
    if (imageInfos && imageInfos.qrcode) {
      ctx.drawImage(imageInfos.qrcode.path, qrcodeX, qrcodeY, qrcodeSize, qrcodeSize);
    }

    // 绘制提示文字
    ctx.setFillStyle('#333333');
    ctx.setFontSize(canvasWidth * 0.04);
    ctx.setTextAlign('center');
    ctx.fillText('扫码加入幸福具乐部', canvasWidth / 2, qrcodeY + qrcodeSize + 60);

    // 完成绘制
    ctx.draw(false, () => {
      console.log('绘制完成，准备生成图片');
      setTimeout(() => {
        uni.canvasToTempFilePath({
          canvasId: 'posterCanvas',
          width: canvasSize.value.width,
          height: canvasSize.value.height,
          destWidth: canvasSize.value.width,
          destHeight: canvasSize.value.height,
          fileType: 'png',
          quality: 1,
          success: (res) => {
            posterUrl.value = res.tempFilePath;
            isGenerating.value = false;
            console.log('海报生成成功:', res.tempFilePath);
          },
          fail: (err) => {
            console.error('生成海报图片失败', err);
            isGenerating.value = false;
            showDebugInfo();
            uni.showToast({
              title: '海报生成失败',
              icon: 'none'
            });
          }
        });
      }, 800);
    });
  } catch (error) {
    console.error('生成海报过程出错', error);
    isGenerating.value = false;
    uni.showToast({
      title: '海报生成失败',
      icon: 'none'
    });
  }
};

// 获取邀请海报
const getInvitePosterData = async () => {
  uni.showLoading({
    title: '加载中...'
  });
  const res = await getInvitePoster();
  if (res.code === 0) {
    baseMap.value = res.data.basemap;
    qrcode.value = res.data.qrcode;
    const qrcodeUrl = decodeURIComponent(qrcode.value);
    posterData.value.qrcode = qrcodeUrl;
    const basemapUrl = decodeURIComponent(baseMap.value);
    posterData.value.basemap = basemapUrl;
    setTimeout(() => {
      ctxgeneratePoster();
    }, 500);
  }
  uni.hideLoading();
};

// 分享到微信
const shareToWechat = () => {
  if (!posterUrl.value) {
    return uni.showToast({
      title: '海报尚未生成完成',
      icon: 'none'
    });
  }

  uni.share({
    provider: 'weixin',
    scene: 'WXSceneSession',
    type: 2,
    imageUrl: posterUrl.value,
    success: function (res) {
      console.log('分享成功', res);
      uni.showToast({
        title: '分享成功',
        icon: 'success'
      });
    },
    fail: function (err) {
      console.log('分享失败', err);
      uni.showToast({
        title: '分享失败',
        icon: 'none'
      });
    }
  });
};

// 生成海报
const generatePoster = () => {
  uni.navigateTo({
    url: '/pages/generatePoster/generatePoster?qrcode=' + qrcode.value + '&basemap=' + baseMap.value
  });
};

// 邀请记录
const goToRecord = () => {
  uni.navigateTo({
    url: '/pages/inviteFriendsRecord/inviteFriendsRecord'
  });
};

const goToRule = () => {
  uni.navigateTo({
    url: '/pages/agreement/agreement?type=inviteRules'
  });
};
</script>

<style lang="scss" scoped>
.invite-friends {
  min-height: 100vh;
  position: relative;
  background: #f8f8f8;

  // 操作标签
  .action-tabs {
    position: absolute;
    right: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 34rpx;
    margin-top: 30rpx;
    .tab-item {
      padding: 24rpx 36rpx;
      border-radius: 34rpx 0px 0px 34rpx;
      background: #ffffff;
      color: #333333;
      font-size: 24rpx;
    }
  }

  // 邀请内容
  .invite-content {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    .base-map {
      width: 100%;
      border-radius: 20rpx;
      box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
    }
    
    .qrcode-wrapper {
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      bottom: 34vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      
      .qrcode {
        width: 200rpx;
        height: 200rpx;
        background: #fff;
        padding: 10rpx;
        border-radius: 12rpx;
        box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
      }
      
      .qrcode-tip {
        margin-top: 16rpx;
        font-size: 24rpx;
        color: #666;
      }
    }
  }

  // 底部按钮
  .footer-buttons {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    padding: 30rpx 30rpx calc(30rpx + constant(safe-area-inset-bottom));
    padding: 30rpx 30rpx calc(30rpx + env(safe-area-inset-bottom));
    background: #ffffff;
    box-shadow: 0px 0px 12px 0px rgba(238, 239, 241, 0.50);

    .btn {
      flex: 1;
      height: 90rpx;
      line-height: 90rpx;
      text-align: center;
      font-size: 32rpx;
      font-weight: 500;
      border-radius: 10rpx;
    }

    .invite-now {
      background: #f6f7f8;
      color: #4e5969;
      margin-right: 20rpx;
    }

    .generate-poster {
      background: #f92d47;
      color: #ffffff;
    }
  }
}
</style>
