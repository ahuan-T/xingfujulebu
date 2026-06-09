<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-17 17:24:06
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-06-03 14:18:20
 * @FilePath: /xingfujulebu_app/src/pages/users/generatePoster/generatePoster.vue
 * @Description: 生成海报页面
-->

<template>
  <view class="poster-page">
    <!-- 海报预览区域 -->
    <view class="poster-preview">
      <view class="poster-container" v-if="posterUrl" :style="posterContainerStyle">
        <image class="poster-image" :src="posterUrl" mode="aspectFit" style="width: 100%; height: 100%;"></image>
      </view>
      <view class="loading" v-else>
        <u-loading-icon mode="circle" color="#FC2642"></u-loading-icon>
        <text>海报生成中...</text>
        <text class="loading-tip" v-if="isGenerating">请稍候，正在处理图片...</text>
      </view>
    </view>

    <!-- 底部分享按钮区域 -->
    <view class="action-buttons">
      <view class="share-btn wechat" @click="shareToWechat" :class="{ disabled: !posterUrl }">
        <image src="/static/images/profile/fx_1.png" mode="aspectFit"></image>
        <text>微信好友</text>
      </view>
      <view class="share-btn moments" @click="shareToMoments" :class="{ disabled: !posterUrl }">
        <image src="/static/images/profile/fx_3.png" mode="aspectFit"></image>
        <text>朋友圈</text>
      </view>
      <view class="share-btn save" @click="saveToLocal" :class="{ disabled: !posterUrl }">
        <image src="/static/images/profile/fx_2.png" mode="aspectFit"></image>
        <text>保存至本地</text>
      </view>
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
import { ref, onMounted, reactive, onUnmounted } from 'vue';
import { onLoad } from '@dcloudio/uni-app';

// 是否为开发环境
const isDev = ref(process.env.NODE_ENV === 'development');

onLoad((options) => {
  console.log('海报页面接收到的参数:', options);

  // 如果没有传入参数，显示错误提示
  if (!options || (!options.qrcode && !options.basemap)) {
    console.log('没有传入海报参数');
    uni.showToast({
      title: '缺少海报素材',
      icon: 'none',
      duration: 2000
    });
    return;
  }

  // 在处理参数前先获取设备信息，确保布局正确
  getDeviceInfo();

  if (options.qrcode) {
    try {
      // 处理可能的URL编码问题
      const qrcodeUrl = decodeURIComponent(options.qrcode);
      console.log('解码后的二维码URL:', qrcodeUrl);
      posterData.value.qrcode = qrcodeUrl;
    } catch (e) {
      console.error('二维码URL解码失败，使用原始值:', options.qrcode);
      posterData.value.qrcode = options.qrcode;
    }
  }
  if (options.basemap) {
    try {
      // 处理可能的URL编码问题
      const basemapUrl = decodeURIComponent(options.basemap);
      console.log('解码后的背景图URL:', basemapUrl);
      posterData.value.basemap = basemapUrl;
    } catch (e) {
      console.error('背景图URL解码失败，使用原始值:', options.basemap);
      posterData.value.basemap = options.basemap;
    }
  }

  console.log('设置后的海报数据:', posterData.value);

  // 确保页面加载后有延迟再生成海报，给足够时间初始化
  setTimeout(() => {
    generatePoster();
  }, 500);
});

// 海报图片URL
const posterUrl = ref('');
// 设备信息
const deviceInfo = ref({
  screenWidth: 375,
  screenHeight: 667,
  windowWidth: 375,
  windowHeight: 667,
  safeAreaBottom: 0,
  pixelRatio: 2
});
// 画布尺寸
const canvasSize = ref({
  width: 750,
  height: 1334,
  containerWidth: 300,
  containerHeight: 400
});

// 海报数据
const posterData = ref({
  qrcode: '',
  basemap: ''
});

// 图片加载状态
const imagesLoaded = ref({
  qrcode: false,
  basemap: false
});

// 生成状态
const isGenerating = ref(false);

// 获取设备信息
const getDeviceInfo = () => {
  try {
    const systemInfo = uni.getSystemInfoSync();
    console.log('原始系统信息:', systemInfo);

    // 保存设备信息
    deviceInfo.value = {
      screenWidth: systemInfo.screenWidth,
      screenHeight: systemInfo.screenHeight,
      windowWidth: systemInfo.windowWidth,
      windowHeight: systemInfo.windowHeight,
      safeAreaBottom: systemInfo.safeAreaInsets ? systemInfo.safeAreaInsets.bottom : 0,
      pixelRatio: systemInfo.pixelRatio || 2
    };

    // 使用屏幕完整宽度作为容器宽度
    const containerWidth = systemInfo.windowWidth; // 使用100%的屏幕宽度

    // 计算画布尺寸，使用标准海报比例
    const pixelRatio = deviceInfo.value.pixelRatio; // 使用设备像素比，确保高清晰度

    // 画布宽度使用容器宽度乘以像素比，确保清晰度
    const canvasWidth = Math.round(containerWidth * pixelRatio);

    // 画布高度使用 16:9 的比例（更适合手机屏幕）
    const canvasHeight = Math.round(canvasWidth * (16 / 9));

    // 设置画布尺寸
    canvasSize.value = {
      width: canvasWidth,
      height: canvasHeight,
      containerWidth: containerWidth,
      containerHeight: containerWidth * (16 / 9)
    };

    console.log('设备信息:', deviceInfo.value);
    console.log('画布尺寸:', canvasSize.value);

    // 更新容器样式
    updateContainerStyle();
  } catch (e) {
    console.error('获取设备信息失败', e);
    // 使用默认尺寸
    canvasSize.value = {
      width: 600,
      height: 800,
      containerWidth: 300,
      containerHeight: 400
    };

    // 尝试更新容器样式
    updateContainerStyle();
  }
};

// 更新容器样式
const updateContainerStyle = () => {
  posterContainerStyle.value = {
    width: '100%', // 填充整个宽度
    height: '100%', // 填充整个高度
    margin: '0',
    padding: '0',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    boxSizing: 'border-box' // 确保padding不会导致宽度溢出
  };
};

// 响应式的容器样式
const posterContainerStyle = ref({
  width: '100%',
  margin: '0'
});

// 页面加载时生成海报
onMounted(() => {
  // getDeviceInfo() 已在 onLoad 中调用

  // Canvas元素可能还未完全渲染，可以在这里添加其他初始化逻辑
  console.log('页面已挂载，等待海报生成');
});

// 监听页面显示事件，处理可能的屏幕旋转或尺寸变化
const onPageShow = () => {
  // 检查页面尺寸是否需要重新计算
  getDeviceInfo();

  // 如果海报已经生成，不需要重新生成
  if (!posterUrl.value && posterData.value.qrcode && posterData.value.basemap) {
    console.log('页面显示，重新生成海报');
    generatePoster();
  }
};

// 绑定页面显示事件
uni.$on('hook:onShow', onPageShow);

// 清理事件监听
onUnmounted(() => {
  uni.$off('hook:onShow', onPageShow);
});

// 预加载图片
const preloadImages = () => {
  if (!posterData.value.qrcode || !posterData.value.basemap) {
    console.error('海报素材不完整', posterData.value);
    uni.showToast({
      title: '海报素材不完整',
      icon: 'none'
    });
    return Promise.reject('海报素材不完整');
  }

  console.log('开始预加载图片:', posterData.value);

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
          console.log('二维码下载成功:', res.tempFilePath);
          uni.getImageInfo({
            src: res.tempFilePath,
            success: (imgRes) => {
              console.log('二维码信息获取成功:', imgRes);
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
          console.log('背景图下载成功:', res.tempFilePath);
          uni.getImageInfo({
            src: res.tempFilePath,
            success: (imgRes) => {
              console.log('背景图信息获取成功:', imgRes);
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
              console.error('背景图信息获取失败:', err);
              checkComplete();
            }
          });
        } else {
          console.error('背景图下载失败:', res);
          checkComplete();
        }
      },
      fail: (err) => {
        console.error('背景图下载失败:', err);
        checkComplete();
      }
    });
  });
};

// 生成海报
const generatePoster = async () => {
  try {
    console.log('开始生成海报', posterData.value);
    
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

// 显示调试信息
const showDebugInfo = () => {
  console.log('===== 调试信息 =====');
  console.log('设备信息:', deviceInfo.value);
  console.log('画布尺寸:', canvasSize.value);
  console.log('海报数据:', posterData.value);
  console.log('图片加载状态:', imagesLoaded.value);

  // 为方便调试，尝试直接加载原始图片
  if (posterData.value.basemap) {
    uni.getImageInfo({
      src: posterData.value.basemap,
      success: (res) => console.log('原始背景图可访问:', res),
      fail: (err) => console.error('原始背景图不可访问:', err)
    });
  }

  if (posterData.value.qrcode) {
    uni.getImageInfo({
      src: posterData.value.qrcode,
      success: (res) => console.log('原始二维码可访问:', res),
      fail: (err) => console.error('原始二维码不可访问:', err)
    });
  }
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

// 分享到朋友圈
const shareToMoments = () => {
  if (!posterUrl.value) {
    return uni.showToast({
      title: '海报尚未生成完成',
      icon: 'none'
    });
  }

  uni.share({
    provider: 'weixin',
    scene: 'WXSceneTimeline',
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

// 保存到本地
const saveToLocal = () => {
  if (!posterUrl.value) {
    return uni.showToast({
      title: '海报尚未生成完成',
      icon: 'none'
    });
  }

  // 显示加载状态
  uni.showLoading({
    title: '正在保存...'
  });

  // 处理base64图片
  if (posterUrl.value.startsWith('data:image')) {
    console.log('检测到base64图片，正在转换...');
    // 将base64转为本地临时文件
    const base64Data = posterUrl.value.split(',')[1];
    const arrayBuffer = uni.base64ToArrayBuffer(base64Data);

    uni.getFileSystemManager().writeFile({
      filePath: `${uni.env.USER_DATA_PATH}/poster_temp.png`,
      data: arrayBuffer,
      encoding: 'binary',
      success: () => {
        console.log('base64转换成功，保存临时文件');
        // 保存转换后的文件
        uni.saveImageToPhotosAlbum({
          filePath: `${uni.env.USER_DATA_PATH}/poster_temp.png`,
          success: function () {
            uni.hideLoading();
            uni.showToast({
              title: '保存成功',
              icon: 'success'
            });
          },
          fail: function (err) {
            handleSaveError(err);
          }
        });
      },
      fail: (err) => {
        console.error('转换base64失败:', err);
        uni.hideLoading();
        uni.showToast({
          title: '图片处理失败',
          icon: 'none'
        });
      }
    });
  } else {
    // 直接保存文件路径
    uni.saveImageToPhotosAlbum({
      filePath: posterUrl.value,
      success: function () {
        uni.hideLoading();
        uni.showToast({
          title: '保存成功',
          icon: 'success'
        });
      },
      fail: function (err) {
        handleSaveError(err);
      }
    });
  }
};

// 处理保存错误
const handleSaveError = (err) => {
  uni.hideLoading();
  console.error('保存失败', err);
  // 检查是否是权限问题
  if (err.errMsg.indexOf('auth deny') >= 0 || err.errMsg.indexOf('authorize') >= 0) {
    uni.showModal({
      title: '提示',
      content: '需要授权访问相册才能保存图片',
      confirmText: '去设置',
      success(res) {
        if (res.confirm) {
          uni.openSetting();
        }
      }
    });
  } else {
    uni.showToast({
      title: '保存失败',
      icon: 'none'
    });
  }
};

// 返回上一页
const goBack = () => {
  uni.navigateBack();
};
</script>

<style lang="scss" scoped>
/* 全局样式，防止整个页面滚动 */
page {
  overflow: hidden;
  width: 100%;
  height: 100%;
  background-color: #f5f5f5;
}

.poster-page {
  min-height: 100vh;
  height: 100vh; // 固定高度
  background-color: #f5f5f5;
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden; // 防止出现滚动条
  padding: 0;
  margin: 0;

  // 海报预览区域
  .poster-preview {
    padding: 20rpx; // 添加适当的内边距
    display: flex;
    justify-content: center;
    align-items: center;
    flex: 1;
    width: 100%;
    box-sizing: border-box;
    height: calc(100vh - 260rpx); // 减去底部按钮高度
    overflow: hidden; // 防止出现滚动条
    margin-bottom: 20rpx; // 与底部按钮保持一定距离

    .poster-container {
      background-color: #ffffff;
      border-radius: 16rpx; // 添加圆角
      overflow: hidden;
      box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1); // 添加轻微阴影
      transition: all 0.3s ease;
      max-width: 100%; // 确保不超过屏幕宽度
      width: 100%; // 填充整个宽度
      height: 100%; // 填充整个高度

      .poster-image {
        width: 100%;
        height: 100%;
        object-fit: cover; // 确保图片填充整个容器
        display: block;
      }
    }

    .loading {
      height: 100%;
      width: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      color: #999;
      font-size: 28rpx;

      text {
        margin-top: 20rpx;
      }

      .loading-tip {
        font-size: 24rpx;
        color: #666;
        margin-top: 10rpx;
      }
    }
  }

  // 底部分享按钮区域
  .action-buttons {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    justify-content: space-around;
    padding: 30rpx 0 calc(50rpx + env(safe-area-inset-bottom, 0));
    background-color: #ffffff;
    box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
    z-index: 10;

    .share-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 10rpx;
      transition: opacity 0.3s;

      &.disabled {
        opacity: 0.5;
        pointer-events: none;
      }

      image {
        width: 100rpx;
        height: 100rpx;
        margin-bottom: 12rpx;
      }

      text {
        font-size: 28rpx;
        color: #333;
      }
    }
  }
}
</style>
