<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-02-28 16:16:24
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-06-27 14:43:16
 * @FilePath: /xingfujulebu_app/pages/guide/guide.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
	<view class="guide-page">
		<view class="guide-page-bg">
			<video v-if="contentType === 6" :src="bgVideo" autoplay loop show-center-play-btn="false"
				show-fullscreen-btn="false" show-play-btn="false" show-progress="false" class="guide-page-bg-video"
				:controls="false" object-fit="cover" enable-play-gesture="false" enable-progress-gesture="false">
				<cover-view view class="skip" :style="weatherStyle" @click="skip">
					跳过 {{ countdown }}s
				</cover-view>
			</video>
			<image v-else :src="bgImg" mode="aspectFill" class="guide-page-bg-img">
				<view class="skip" :style="weatherStyle" @click="skip">
					跳过 {{ countdown }}s
				</view>
			</image>
		</view>
		<view class="guide-page-title">
			<text>欢迎来到幸福俱乐部</text>
			<text>幸福陪伴者</text>
		</view>
	</view>
</template>

<script setup>
 	import { getLaunchPage } from '@/api/index'
	import { useUserStore } from '@/store/modules/user'
	import { ref, computed } from 'vue'
	import { onLoad, onUnload } from '@dcloudio/uni-app'
	const userStore = useUserStore()
	
	const countdown = ref(6)
	const menuButtonInfo = ref(null)
	const timer = ref(null)
	const bgVideo = ref('')
	const bgImg = ref('')
	const contentType = ref(2)
  const statusBarHeight = ref(0)
	const headerHeight = ref(0)

	const weatherStyle = computed(() => {
		if (menuButtonInfo.value) {
			return {
				marginTop: (menuButtonInfo.value.height + 10) + 'px'  // 20px 为额外间距
			}
		}
		return {}
	})

	onLoad(() => {
		getSystemInfo()
		getData()
	})

	onUnload(() => {
		clearInterval(timer.value)
		timer.value = null
	})

	const getSystemInfo = () => {
		// #ifdef H5
		statusBarHeight.value = 0;
		headerHeight.value = 88 * (document.documentElement.clientWidth / 750);
		// #endif

		// #ifndef H5
		uni.getSystemInfo({
			success: (res) => {
				statusBarHeight.value = res.statusBarHeight;
				headerHeight.value = 88 * (res.windowWidth / 750);

				// #ifdef MP-WEIXIN
				menuButtonInfo.value = uni.getMenuButtonBoundingClientRect();
				// #endif
			}
		});
		// #endif
	}

	const startCountdown = () => {
		timer.value = setInterval(() => {
			if (countdown.value > 0) {
				countdown.value--;
			} else {
				clearInterval(timer.value);
				timer.value = null;
				goToIndex();
			}
		}, 1000);
	}

	const skip = () => {
		// 清除定时器
		if (timer.value) {
			clearInterval(timer.value);
			timer.value = null;
		}
		goToIndex();
	}

	const goToIndex = () => {
		// 判断用户有没有登录
		if (userStore.isLogin) {
			uni.switchTab({
				url: '/pages/home/home'
			})
		} else {
			uni.redirectTo({
				url: '/pages/login/login'
			})
		}
	}

	const getData = async () => {
		try {
			const res = await getLaunchPage();
			if (res.code === 0 && res.data) {
				const { data, type } = res.data;
				contentType.value = type;

				// 6为视频，2为图片
				if (type === 6) {
					bgVideo.value = data;
				} else {
					bgImg.value = data;
				}

				// 数据加载完成后开始倒计时
				startCountdown();
			} else {
				// 如果接口请求失败，使用默认图片
				contentType.value = 2;
				bgImg.value = '/static/images/launch_bg.png';
				startCountdown();
			}
		} catch (error) {
			console.log('获取启动页数据失败:', error);
			// 出错时也使用默认图片
			contentType.value = 2;
			bgImg.value = '/static/images/launch_bg.png';
			startCountdown();
		}
	}
</script>

<style lang="scss" scoped>
	.guide-page {
		width: 100vw;
		height: 100vh;
		background-color: #fff;
		// overflow: hidden;
		position: relative;
		
		.guide-page-bg {
			width: 100%;
			height: 85vh;
			position: relative;
			// overflow: hidden;
			
			.guide-page-bg-img {
				width: 100%;
				height: 100%;
				object-fit: cover;
				.skip {
					position: absolute;
					top: 106rpx;
					right: 28rpx;
					text-align: center;
					color: #fff;
					background: rgba(0, 0, 0, 0.8);
					border-radius: 32rpx;
					font-size: 30rpx;
					padding: 10rpx 24rpx;
					border: 1rpx solid rgba(255, 255, 255, 0.3);
					box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.3);
					font-weight: 500;
				}
			}
			
			.guide-page-bg-video {
				width: 100%;
				height: 100%;
				object-fit: cover;
				z-index: 0;
				position: absolute;
				top: 0;
				left: 0;
				background-color: #fff;
				.skip {
					position: absolute;
					top: 106rpx;
					right: 28rpx;
					text-align: center;
					color: #fff;
					// background: rgba(0, 0, 0, 0.8);
					border-radius: 32rpx;
					font-size: 30rpx;
					padding: 10rpx 24rpx;
					font-weight: 500;
				}
			}
		}
		
		.guide-page-title {
			height: 15vh;
			color: #f92d47;
			text-align: center;
			font-weight: 400; 
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			
			text:nth-child(1) {
				font-size: 42rpx;
				margin-bottom: 28rpx;
			}
			
			text:nth-child(2) {
				font-size: 30rpx;
			}
		}
	}
</style>
