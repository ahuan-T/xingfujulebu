<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-03-06 17:01:03
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-06-26 17:20:05
 * @FilePath: /xingfujulebu_app/src/pages/shop/shop.vue
 * @Description: 幸福豆商城页面
-->
<template>
	<view class="shop-container">
		<!-- 头部 -->
		<u-sticky offset-top="0" customNavHeight="0">
			<view class="shop-header" :style="{ paddingTop: statusBarHeight + 'px' }">
				<view class="shop-title">幸福豆剩余：{{ formatFenToYuan(userinfo.wallet) }}</view>
				<view class="exchange-record" @click="goToExchangeRecord">兑换记录</view>
			</view>
		</u-sticky>
		<!-- 商品列表 -->
		<scroll-view 
			scroll-y 
			@scrolltolower="loadMore" 
			refresher-enabled="true" 
			:refresher-triggered="refresherTriggered"
			@refresherrefresh="onRefresherRefresh" 
			refresher-threshold="80" 
			refresher-default-style="black"
			refresher-background="#fafafa"
			:style="{ height: scrollViewHeight + 'px' }"
		>
			<view class="product-list">
				<view class="product-item" v-for="(item, index) in productList" :key="index" @click="goToProductDetail(item)">
					<image class="product-image" :src="item.cover" mode="aspectFill"></image>
					<view class="product-title">{{ item.name }}</view>
					<view class="product-price">
						<text class="price-value">{{ formatFenToYuan(item.price) }}</text>
						<text class="price-unit">幸福豆</text>
					</view>
				</view>
			</view>

			<!-- 空状态 -->
			<view v-if="!loading && productList.length === 0" class="empty-state">
				<image class="empty-icon" src="/static/images/empty.png" mode="aspectFit"></image>
				<text class="empty-text">暂无商品</text>
			</view>

			<!-- 加载状态 -->
			<view class="loading-more" v-if="loading">
				<u-loading-icon></u-loading-icon>
				<text class="loading-text">加载中...</text>
			</view>

			<!-- 没有更多数据提示 -->
			<view class="no-more" v-if="!loading && !hasMore && productList.length > 0">
				<text class="no-more-text">— 已经到底啦 —</text>
			</view>
		</scroll-view>
	</view>
</template>
	
<script setup>
import { ref, onMounted, computed } from 'vue';
import { getGoodsList } from '@/api/index';
import { getUserinfo } from '@/api/public';
import { formatFenToYuan } from '@/utils/index';
import { onShow } from '@dcloudio/uni-app'
import Routine from '@/libs/routine';

// 商品列表
const productList = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(10);
const loading = ref(false);
const hasMore = ref(true);
const headerHeight = ref(0); // 头部高度
const statusBarHeight = ref(0); // 状态栏高度
const menuButtonInfo = ref({}); // 菜单按钮信息
const userinfo = ref({}); // 用户信息
const refresherTriggered = ref(false); // scroll-view 下拉刷新状态
const scrollViewHeight = ref(0); // 新增的 scrollView 高度

// 初始化
onMounted(() => {
	getSystemInfo();
	getProductList();
});

onShow(() => {
	getUserinfoData();
})

// 获取用户信息
const getUserinfoData = async () => {
	const res = await getUserinfo();
	if (res.code === 0) {
		userinfo.value = res.data.res;
	}
};

// 获取系统信息
const getSystemInfo = async () => {
	try {
		// 使用 routine.js 中的方法获取系统信息
		const systemInfo = await Routine.getSystemInfo();
		statusBarHeight.value = systemInfo.statusBarHeight;
		
		// 计算头部高度
		// #ifdef H5
		headerHeight.value = 88 * (document.documentElement.clientWidth / 750);
		// #endif

		// #ifndef H5
		// APP平台需要特殊处理
		// #ifdef APP-PLUS
		headerHeight.value = 44 + systemInfo.statusBarHeight;
		// #endif
		
		// 非APP平台
		// #ifndef APP-PLUS
		headerHeight.value = 88 * (systemInfo.windowWidth / 750);
		// #endif

		// #ifdef MP-WEIXIN
		const buttonInfo = uni.getMenuButtonBoundingClientRect();
		menuButtonInfo.value = buttonInfo;
		// #endif
		// #endif

		// 计算 scroll-view 高度
		await calculateScrollViewHeight();
		
		console.log('系统信息获取成功:', {
			statusBarHeight: statusBarHeight.value,
			headerHeight: headerHeight.value,
			scrollViewHeight: scrollViewHeight.value,
			systemInfo
		});
	} catch (error) {
		console.error('获取系统信息失败:', error);
		// 设置默认值
		statusBarHeight.value = 20;
		headerHeight.value = 64;
		scrollViewHeight.value = 500;
	}
};

// 计算 scroll-view 高度
const calculateScrollViewHeight = async () => {
	try {
		const result = await Routine.calculateScrollViewHeight(88); // 88rpx 头部高度
		scrollViewHeight.value = result.scrollViewHeight;
		
		console.log('scroll-view 高度计算:', result);
	} catch (error) {
		console.error('计算 scroll-view 高度失败:', error);
		scrollViewHeight.value = 500; // 默认高度
	}
};

// 获取商品列表
const getProductList = async (isRefresh = false) => {
	if (loading.value) return;
	if (!hasMore.value && !isRefresh) return;
	
	loading.value = true;
	try {
		const res = await getGoodsList({
			page: page.value,
			limit: pageSize.value
		});
		
		if(res.code === 0) {
			// 如果是刷新或第一页，替换列表；否则追加数据
			if (isRefresh || page.value === 1) {
				productList.value = res.data.list;
			} else {
				productList.value = [...productList.value, ...res.data.list];
			}
			
			// 更新总数和分页状态
			total.value = res.data.total;
			hasMore.value = productList.value.length < total.value;
			
			// 如果有更多数据，页码加1
			if (hasMore.value && !isRefresh) {
				page.value += 1;
			}
			
			console.log(`商品列表已加载: ${productList.value.length}/${total.value}, 页码: ${page.value}, 是否有更多: ${hasMore.value}`);
		}
	} catch (error) {
		console.error('获取商品列表失败:', error);
		uni.showToast({
			title: '加载失败，请重试',
			icon: 'none'
		});
	} finally {
		loading.value = false;
	}
};

// 加载更多
const loadMore = () => {
	if (loading.value || !hasMore.value) {
		console.log('加载被阻止：', loading.value ? '正在加载中' : '已加载全部');
		return;
	}
	
	getProductList();
};

// 跳转到商品详情
const goToProductDetail = (item) => {
	uni.navigateTo({
		url: `/pages/productDetails/productDetails?id=${item.id}`
	});
};

// 跳转到兑换记录
const goToExchangeRecord = () => {
	uni.navigateTo({
		url: '/pages/exchangeRecord/exchangeRecord'
	});
};

// scroll-view 下拉刷新处理
const onRefresherRefresh = async () => {
	// 设置刷新状态为 true，显示刷新动画
	refresherTriggered.value = true;
	
	try {
		// 重置分页状态
		page.value = 1;
		hasMore.value = true;
		
		// 并行获取用户信息和商品列表
		await Promise.all([
			getUserinfoData(),
			getProductList(true)
		]);
		
		uni.showToast({
			title: '刷新成功',
			icon: 'success'
		});
	} catch (error) {
		uni.showToast({
			title: '刷新失败，请重试',
			icon: 'none'
		});
	} finally {
		// 延迟一点时间再停止刷新动画，让用户看到刷新完成的效果
		setTimeout(() => {
			refresherTriggered.value = false;
		}, 500);
	}
};
</script>

<style lang="scss" scoped>
.shop-container {
	min-height: 100vh;
	background: #fafafa;
}

// 头部样式
.shop-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 0 30rpx;
	height: 88rpx;
	background-color: #FF3141;
	color: #FFFFFF;
	
	.shop-title {
		font-size: 30rpx;
		font-weight: 500;
	}
	
	.exchange-record {
		font-size: 28rpx;
	}
}

// 商品列表
.product-list {
	display: flex;
	flex-wrap: wrap;
	padding: 20rpx;
	justify-content: space-between;
	
	.product-item {
		width: calc(50% - 10rpx);
		margin-bottom: 20rpx;
		background-color: #FFFFFF;
		border-radius: 12rpx;
		overflow: hidden;
		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
		
		.product-image {
			width: 100%;
			height: 320rpx;
			background-color: #f5f5f5;
		}
		
		.product-title {
			padding: 16rpx;
			font-size: 28rpx;
			color: #333333;
			line-height: 1.4;
			overflow: hidden;
			text-overflow: ellipsis;
			display: -webkit-box;
			-webkit-line-clamp: 2;
			-webkit-box-orient: vertical;
		}
		
		.product-price {
			padding: 0 16rpx 16rpx;
			display: flex;
			align-items: baseline;
			
			.price-value {
				font-size: 36rpx;
				font-weight: bold;
				color: #FF3141;
			}
			
			.price-unit {
				font-size: 22rpx;
				color: #4e5969;
				margin-left: 4rpx;
			}
		}
	}
}

// 加载更多
.loading-more {
	text-align: center;
	padding: 30rpx 0;
	display: flex;
	align-items: center;
	justify-content: center;
	
	.loading-text {
		font-size: 24rpx;
		color: #999999;
		margin-left: 10rpx;
	}
}

// 底部导航栏
.tab-bar {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	height: 100rpx;
	background-color: #FFFFFF;
	display: flex;
	border-top: 1rpx solid #EEEEEE;
	z-index: 99;
	
	.tab-item {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding-top: 10rpx;
		
		.tab-icon {
			width: 48rpx;
			height: 48rpx;
			margin-bottom: 6rpx;
		}
		
		.tab-text {
			font-size: 22rpx;
			color: #666666;
		}
		
		&.active {
			.tab-text {
				color: #FF3141;
			}
		}
	}
}

// 安全区域
.safe-area-bottom {
	height: constant(safe-area-inset-bottom);
	height: env(safe-area-inset-bottom);
}

// 空状态
.empty-state {
	text-align: center;
	padding: 30rpx 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	
	.empty-icon {
		width: 120rpx;
		height: 120rpx;
		margin-bottom: 20rpx;
	}
	
	.empty-text {
		font-size: 24rpx;
		color: #999999;
	}
}

// 没有更多数据提示
.no-more {
	text-align: center;
	padding: 30rpx 0;
	font-size: 24rpx;
	color: #999999;
}
</style>
