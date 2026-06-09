<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-18 17:51:57
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-17 14:00:14
 * @FilePath: /xingfujulebu_app/src/pages/users/doingsDetailed/doingsDetailed.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <view class="doings-detailed">
    <!-- 活动内容 -->
    <view class="content">
      <!-- 活动图片 -->
      <view class="activity-banner">
        <u-swiper :list="activityInfo.cover" :autoplay="false" indicator :height="250"></u-swiper>
        <view class="remaining-time" :class="isActivityEnded ? 'ended' : ''">{{ remainingTimeText }}</view>
      </view>

      <!-- 活动基本信息 -->
      <view class="activity-info">
        <view class="activity-title">{{ activityInfo.title }}</view>
        <view class="info-item">
          <image class="info-icon" src="/static/images/icon_1.png" mode="scaleToFill" />
          <text class="info-label">活动时间：</text>
          <text class="info-text">{{ formatActivityTime(activityInfo.start_time) }} - {{
            formatActivityTime(activityInfo.end_time) }}</text>
        </view>

        <view class="info-item">
          <image class="info-icon" src="/static/images/icon_2.png" mode="scaleToFill" />
          <text class="info-label">活动形式：</text>
          <text class="info-text">{{ activityInfo.meet_form == 1 ? '线上' : '线下' }}</text>
        </view>

        <view class="info-item">
          <image class="info-icon" src="/static/images/icon_3.png" mode="scaleToFill" />
          <text class="info-label">活动参与人数：</text>
          <text class="info-text">男{{ activityInfo.man_num }}人/女{{ activityInfo.woman_num }}人</text>
        </view>

        <view class="info-item">
          <image class="info-icon" src="/static/images/icon_5.png" mode="scaleToFill" />
          <text class="info-label">地址：</text>
          <text class="info-text">{{ getAreaNameByCode(activityInfo.city) }}-{{ activityInfo.address }}</text>
        </view>
      </view>

      <view class="activity-content">
        <!-- 报名人数统计 -->
        <view class="signup-stats">
          <view class="male-stats" :style="{ width: 50 + '%' }">
            <text class="gender-icon">♂ 男：{{ activityInfo.re_man }}人</text>
          </view>
          <view class="female-stats" :style="{ width: 50 + '%' }">
            <text class="gender-icon">♀ 女：{{ activityInfo.re_woman }}人</text>
          </view>
        </view>
        <!-- 活动介绍 -->
        <view class="activity-intro">
          <view class="intro-header">
            <Title title="活动介绍"></Title>
          </view>
          <view class="pt-[20rpx]">
            <rich-text :nodes="activityInfo.content"></rich-text>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部按钮 -->
    <view class="bottom-action">
      <button class="join-btn" @click="share(activityInfo)">分享（邀请会员）</button>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { getActivityDetail } from '@/api/index';
import { onLoad, onShareAppMessage, onShareTimeline } from '@dcloudio/uni-app';
import { getAreaNameByCode } from '@/utils/index';
import dayjs from 'dayjs';

const ShareLink = ref('')

// 每秒更新一次剩余时间的定时器
let timer;

// 活动信息
const activityInfo = ref({});

// 计算剩余时间
const remainingTimeText = ref('计算中...');

// 计算男女比例
const totalSignups = computed(() => activityInfo.value.re_man + activityInfo.value.re_woman);
const malePercentage = computed(() => {
  return totalSignups.value > 0 ? (activityInfo.value.re_man / totalSignups.value) * 100 : 50;
});
const femalePercentage = computed(() => {
  return totalSignups.value > 0 ? (activityInfo.value.re_woman / totalSignups.value) * 100 : 50;
});

// 更新剩余时间
const updateRemainingTime = () => {
  if (!activityInfo.value.start_time) {
    remainingTimeText.value = '时间未设置';
    return;
  }

  const now = dayjs();
  const endTime = dayjs(activityInfo.value.start_time);

  if (now.isAfter(endTime)) {
    remainingTimeText.value = '已结束报名';
    return;
  }

  const diff = endTime.diff(now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  let timeText = '';
  if (days > 0) {
    timeText = `${days}天${hours}小时${minutes}分${seconds}秒`;
  } else {
    timeText = `${hours}小时${minutes}分${seconds}秒`;
  }
  
  remainingTimeText.value = `${timeText} 停止报名`;
};

// 分享
const share = (info) => {
	// 显示分享选项
	uni.showActionSheet({
		itemList: ['分享给微信好友', '复制链接'],
		success: (res) => {
			switch (res.tapIndex) {
				case 0:
					// 分享给微信好友
					shareToWechat(info, 'friend');
					break;
				case 1:
					// 复制链接
					copyLink(info);
					break;
			}
		}
	});
};

// 分享到微信
const shareToWechat = (info, scene) => {
	// #ifdef MP-WEIXIN
	// 微信小程序分享
	uni.showShareMenu({
		withShareTicket: true,
		menus: ['shareAppMessage', 'shareTimeline']
	});
	// #endif

	// #ifdef H5
	// H5 环境分享
	if (scene === 'friend') {
		// 分享给好友
		uni.share({
			provider: 'weixin',
			scene: 'WXSceneSession',
			type: 0,
      href: ShareLink.value,
			title: info.title,
			summary: `活动时间：${formatActivityTime(info.start_time)} - ${formatActivityTime(info.end_time)}`,
			imageUrl: info.cover && info.cover.length > 0 ? info.cover[0] : '',
			success: () => {
				uni.showToast({
					title: '分享成功',
					icon: 'success'
				});
			},
			fail: () => {
				uni.showToast({
					title: '分享失败',
					icon: 'none'
				});
			}
		});
	} else if (scene === 'timeline') {
		// 分享到朋友圈
		uni.share({
			provider: 'weixin',
			scene: 'WXSceneTimeline',
			type: 0,
      href: ShareLink.value,
			title: info.title,
			summary: `活动时间：${formatActivityTime(info.start_time)} - ${formatActivityTime(info.end_time)}`,
			imageUrl: info.cover && info.cover.length > 0 ? info.cover[0] : '',
			success: () => {
				uni.showToast({
					title: '分享成功',
					icon: 'success'
				});
			},
			fail: () => {
				uni.showToast({
					title: '分享失败',
					icon: 'none'
				});
			}
		});
	}
	// #endif

	// #ifdef APP-PLUS
	// App 环境分享
	uni.share({
		provider: 'weixin',
		scene: scene === 'friend' ? 'WXSceneSession' : 'WXSceneTimeline',
		type: 0,
    href: ShareLink.value,
		title: info.title,
		summary: `活动时间：${formatActivityTime(info.start_time)} - ${formatActivityTime(info.end_time)}`,
		imageUrl: info.cover && info.cover.length > 0 ? info.cover[0] : '',
		success: () => {
			uni.showToast({
				title: '分享成功',
				icon: 'success'
			});
		},
		fail: () => {
			uni.showToast({
				title: '分享失败',
				icon: 'none'
			});
		}
	});
	// #endif
};

// 复制链接
const copyLink = (info) => {
  const activityInfo = `【${info.title}】
    活动时间：${formatActivityTime(info.start_time)} - ${formatActivityTime(info.end_time)}
    活动形式：${info.meet_form == 1 ? '线上' : '线下'}
    活动地点：${info.city} ${info.address}
    参与人数：男${info.man_num}/女${info.woman_num}
    活动详情：${ShareLink.value}`;
	// #ifdef H5
	// H5 环境复制
	if (navigator.clipboard) {
    navigator.clipboard.writeText(activityInfo).then(() => {
			uni.showToast({
				title: '链接已复制',
				icon: 'success'
			});
		}).catch(() => {
			// 降级处理
      copyTextFallback(activityInfo);
		});
	} else {
		// 降级处理
    copyTextFallback(activityInfo);
	}
	// #endif

	// #ifndef H5
	// 非 H5 环境复制
	uni.setClipboardData({
    data: activityInfo,
		success: () => {
			uni.showToast({
				title: '链接已复制',
				icon: 'success'
			});
		},
		fail: () => {
			uni.showToast({
				title: '复制失败',
				icon: 'none'
			});
		}
	});
	// #endif
};

// H5 环境复制文本的降级处理
const copyTextFallback = (text) => {
	const textArea = document.createElement('textarea');
	textArea.value = text;
	textArea.style.position = 'fixed';
	textArea.style.left = '-999999px';
	textArea.style.top = '-999999px';
	document.body.appendChild(textArea);
	textArea.focus();
	textArea.select();
	
	try {
		document.execCommand('copy');
		uni.showToast({
			title: '链接已复制',
			icon: 'success'
		});
	} catch (err) {
		uni.showToast({
			title: '复制失败',
			icon: 'none'
		});
	}
	
	document.body.removeChild(textArea);
};

// 获取活动详情
const getActivityDetailData = async (id) => {
  // 模拟获取活动详情的请求
  console.log('获取活动详情，ID:', id);
  const res = await getActivityDetail(id);
  if(res.code === 0) {
    activityInfo.value = res.data.detail;
    ShareLink.value = res.data.path;
    // 启动定时器更新剩余时间
    updateRemainingTime();
    timer = setInterval(updateRemainingTime, 1000);
  }
  // 实际项目中，这里应该调用API获取活动详情
};

onLoad((options) => {
  console.log(options);
  if(options.id) {
    getActivityDetailData(options.id);
  }
});

// 页面卸载时清除定时器
onUnmounted(() => {
  if (timer) {
    clearInterval(timer);
  }
});

// 计算活动是否已结束
const isActivityEnded = computed(() => {
  if (!activityInfo.value.end_time) return false;
  return dayjs().isAfter(dayjs(activityInfo.value.end_time));
});

// 计算活动是否已开始
const isActivityStarted = computed(() => {
  if (!activityInfo.value.start_time) return false;
  return dayjs().isAfter(dayjs(activityInfo.value.start_time));
});

// 格式化活动时间
const formatActivityTime = (timeString) => {
  if (!timeString) return '';
  return dayjs(timeString).format('YYYY-MM-DD HH:mm');
};
</script>

<style lang="scss" scoped>
.doings-detailed {
  min-height: 100vh;
  background: #f9f9f9;

  // 内容区域
  .content {
    flex: 1;
    padding-bottom: 100px; // 为底部按钮留出空间

    // 活动图片
    .activity-banner {
      background-color: #f8f8f8;
      width: 100%;
      height: 500rpx;
      position: relative;

      .banner-image {
        width: 100%;
        height: 100%;
      }

      .remaining-time {
        position: absolute;
        right: 20rpx;
        bottom: 20rpx;
        background-color: rgba(0, 0, 0, 0.6);
        color: #ffffff;
        font-size: 24rpx;
        padding: 6rpx 16rpx;
        border-radius: 20rpx;
        
        &.ended {
          background-color: rgba(252, 38, 66, 0.8);
        }
      }
    }

    // 活动基本信息
    .activity-info {
      background: #fff;
      padding: 30rpx;

      .activity-title {
        font-size: 36rpx;
        font-weight: 600;
        color: #333;
        margin-bottom: 30rpx;
      }

      .info-item {
        display: flex;
        align-items: center;
        margin-bottom: 20rpx;
        font-size: 28rpx;
        color: #666;
        .info-icon {
          width: 36rpx;
          height: 36rpx;
          margin-right: 10rpx;
        }

        .info-label {
          color: #999;
        }

        .info-text {
          flex: 1;
          color: #333;
        }
      }
    }

    .activity-content {
      background: #ffffff;
      padding: 30rpx;
      margin-top: 24rpx;

      // 报名人数统计
      .signup-stats {
        display: flex;
        height: 80rpx;
        margin: 20rpx 0;
        position: relative;
        border-radius: 8rpx;
        overflow: hidden;

        .male-stats {
          background-color: #2196F3;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          height: 100%;
          position: relative;
          z-index: 1;

          &::after {
            content: '';
            position: absolute;
            right: -20rpx;
            top: 0rpx;
            width: 120rpx;
            height: 100%;
            background-color: #2196F3;
            transform: skewX(-20deg);
            z-index: 2;
          }

          .gender-icon {
            font-size: 28rpx;
            position: relative;
            z-index: 3;
          }
        }

        .female-stats {
          background-color: #FC2642;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          height: 100%;
          position: relative;

          .gender-icon {
            font-size: 28rpx;
            position: relative;
            z-index: 3;
          }
        }
      }

      // 活动介绍
      .activity-intro {
        .intro-header {
          border-bottom: 2rpx solid #f6f6f6;
        }
        .intro-content {
          font-size: 28rpx;
          color: #666;
          line-height: 1.8;
          padding-top: 30rpx;
        }
      }
    }
  }

  // 底部按钮
  .bottom-action {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 24rpx 30rpx calc(20rpx + env(safe-area-inset-bottom));
    background-color: #fff;
    box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);

    .exit-btn {
      height: 90rpx;
      line-height: 90rpx;
      background-color: #f5f5f5;
      color: #333;
      font-size: 32rpx;
      border-radius: 8rpx;
      border: none;
    }
    .join-btn {
      height: 90rpx;
      line-height: 90rpx;
      background: #f92d47;
      color: #ffffff;
      font-size: 32rpx;
      border-radius: 8rpx;
      border: none;
    }
  }
}
</style>
