<!--
 * @Author: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @Date: 2025-05-28 15:22:00
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-08-18 17:51:11
 * @FilePath: /xingfujulebu_coach/src/pages/profile/profile.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
	<view class="profile-container">
		<u-sticky offset-top="0" customNavHeight="0">
			<view class="profile-header" :style="{
				paddingTop: statusBarHeight + 'px',
				backgroundImage: headerBackgroundColor
			}">
				<view class="profile-header-title">
					<text class="title">个人主页</text>
					<view class="icon-box" :style="weatherStyle">
						<view class="icon_badge" @click="goToMessageCenter">
							<image src="@/static/images/profile/icon_1.png" class="icon_h"></image>
							<u-badge :isDot="userinfo.read_num !== 0" class="badge" absolute :offset="[-2, -2]"></u-badge>
						</view>
						<text class=" line"></text>
						<image src="@/static/images/profile/icon_2.png" class="icon_h" @click="goToSetup"></image>
					</view>
				</view>
			</view>
		</u-sticky>
		<view style="padding: 0 24rpx;">
			<view class="user-box">
				<view class="user-info">
					<image :src="userinfo?.avatar || '/static/images/default-avatar.png'" class="avatar"></image>
					<view class="info">
						<view class="name-box">
							<text class="nickname">{{ userinfo?.real_name || '未登录用户' }}</text>
							<text class="job-title">{{ userinfo?.partner || '家访研究员' }}</text>
						</view>
						<view class="user-meta">
							<text>{{ userinfo?.gender === 1 ? '男' : '女' }} | {{ userinfo?.age }}岁</text>
						</view>
					</view>
					<view class="publish-box">
						<text class="publish-btn" @click="publishActivity">发起活动</text>
						<text class="publish-btn" @click="publishService">服务时间</text>
					</view>
				</view>
			</view>

			<view class="stats-box">
				<view class="stats-item" @click="goToDetail('beans')">
					<text class="stats-label">幸福豆</text>
					<text class="stats-value">{{ formatFenToYuan(userinfo?.wallet || 0) }}</text>
					<text class="stats-link">查看明细 ></text>
				</view>
				<view class="divider"></view>
				<view class="stats-item" @click="goToDetail('records')">
					<text class="stats-label">邀请记录</text>
					<text class="stats-value">{{ userinfo?.count || 0 }}</text>
					<text class="stats-link">去邀请 ></text>
				</view>
			</view>
		</view>
		<!-- tab -->
		<view class="tab-box">
			<u-tabs :list="tabList" @click="clickTab" :current="tabIndex" lineWidth="120rpx" lineHeight="10rpx"
				:activeStyle="{ color: '#FC2642', fontWeight: 'bold' }"></u-tabs>

			<!-- 基本信息 -->
			<view class="service-info" v-if="tabIndex === 0">
				<view class="service-info-title">服务信息</view>
				<view class="service-info-box">
					<view class="service-header">
						<view class="service-title-box">
							<up-avatar-group
								:urls="[userinfo.avatar, userinfo.p_avatar]"
								size="35"
								gap="0.4"
							></up-avatar-group>
							<view class="service-title">
								<text class="service-name">{{ userinfo.real_name  }}</text>
								<text class="service-gender">{{ userinfo.gender === 1 ? '男' : '女' }} | {{ userinfo.age
									}}岁</text>
							</view>
							<view class="service-title">
								<text class="service-name">{{ userinfo.p_real_name  }}</text>
								<text class="service-gender">{{ userinfo.p_gender === 1 ? '男' : '女' }} | {{ userinfo.p_age || '33'
									}}岁</text>
							</view>
						</view>
						<view class="edit-btn" @click="editServiceInfo">
							<text>编辑</text>
						</view>
					</view>
					<view class="service-company">
						<text>单位名称：{{ userinfo.unit }}/{{ userinfo.p_unit }}</text>
					</view>
					<view class="service-skills">
						<text>擅长：{{ userinfo.excel }}</text>
					</view>
					<view class="service-stats">
						<view class="service-stat-item">
							<text class="stat-label">服务人次：</text>
							<text class="stat-value">{{ userinfo.count || '0' }}次</text>
						</view>
						<view class="service-stat-item">
							<text class="stat-label">咨询费：</text>
							<view class="fee-values">
								<text>非会员{{ formatFenToYuan(userinfo.reply) }}幸福豆/次 问答</text>
								<text>会员{{ formatFenToYuan(userinfo.reply_vip) }}幸福豆/次 问答</text>
							</view>
						</view>
						<view class="service-stat-item">
							<text class="stat-label">语音电话：</text>
							<text class="stat-value">{{ formatFenToYuan(userinfo.voice) }} 幸福豆/45分钟</text>
						</view>
					</view>
				</view>

				<view class="service-intro">
					<text class="intro-title">服务介绍</text>
					<!-- 富文本 -->
					<rich-text :nodes="userinfo.introduce"></rich-text>
				</view>
			</view>

			<!-- 服务记录 -->
			<ServiceRecord v-if="tabIndex === 1"></ServiceRecord>

			<!-- 陪跑者 -->
			<view class="run-standard" v-if="tabIndex === 2">
				<view class="run-standard-box">
					<text class="run-standard-title" @click="GocreateGroup">创建群聊</text>
					<text class="run-standard-text" @click="goToRunStandard">陪跑标准</text>
				</view>
				<groupList :list="list" @loadMore="loadMoreGroup" @refresh="handleRefreshGroupList" :loading="grouploading"
					:total="groupTotal"></groupList>
			</view>
		</view>

		<up-popup :show="tipShow" mode="center" round="20" @close="tipShow = false" closeOnClickOverlay>
			<view class="popup-content">
				<view class="popup-title">免费登记单身承诺书</view>
				<view class="popup-text">
					本人郑重承诺:本人在宝你脱单平台填写的相亲资料和信息完全真实、准确、完整、合法，并不存在主观上造成虚假、夸大、隐瞒或歧义的情况。承诺当前婚姻状况为单身，若我填写的信息或资料有任何不真实或不准确的地方，我愿意承担由此引起的一切后果和责任，与平台无关。本人已知晓:本着婚恋交友认真严肃的态度，签署承诺书过后，本人将会积极配合当地平台运营商，并向其提供相关证件及证明，如本人证件不齐全的情况下，平台有权不启动对本人的服务或者暂停服务。
				</view>
				<view class="confirm-container">
					<button class="confirm-button" @click="agree">同意宣誓，去填写资料</button>
				</view>
			</view>
		</up-popup>
	</view>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { onLoad, onShow, onPageScroll } from '@dcloudio/uni-app';
import { getUserinfo } from '@/api/public';
import { getGroupList, getIMUserSig } from '@/api/index';
import { formatFenToYuan } from '@/utils/index';

const tipShow = ref(false) // 提示框，初始化为 false
const userinfo = ref({}) // 添加userinfo定义
const tabList = ref([{
	name: '基本信息'
}, {
	name: '服务记录'
}, {
	name: '陪跑者'
}])

const list = ref([])
const groupTotal = ref(0)
const tabIndex = ref(0) // 当前选中的tab
const statusBarHeight = ref(0);
const headerHeight = ref(0);
const menuButtonInfo = ref(null);
const scrollTop = ref(0)
const groupPage = ref(1) // 群聊列表页码
const grouploading = ref(false) // 加载中
watch(tabIndex, (newVal) => {
	if (newVal === 0) {

	} else if (newVal === 2) {
		groupPage.value = 1
		getGroupListData()
	}
})

onLoad(() => {
	getSystemInfo()
})

onShow(() => {
	getUserData()
})

// 获取群聊列表
const getGroupListData = async () => {
	grouploading.value = true
	const res = await getGroupList({
		type: 1,
		page: groupPage.value,
		page_size: 10
	})
	if (res.code === 0) {
		if (groupPage.value === 1) {
			list.value = res.data.list;
		} else {
			list.value = [...list.value, ...res.data.list];
		}
		groupTotal.value = res.data.count
	}
	grouploading.value = false
}

// 跳转服务时间
const publishService = () => {
	if (userinfo.value.introduce) {
		uni.navigateTo({
			url: '/pages/serviceTime/serviceTime'
		})
	} else {
		uni.showToast({
			title: '请先维护个人服务资料',
			icon: 'none'
		})
	}
}

// 加载更多
const loadMoreGroup = (page) => {
	groupPage.value = page;
	getGroupListData();
}

// 监听刷新群组列表事件
const handleRefreshGroupList = () => {
	groupPage.value = 1;
	getGroupListData();
};

onMounted(() => {
	getSystemInfo();
	// 添加事件监听
	uni.$on('refreshGroupList', handleRefreshGroupList);
});

onUnmounted(() => {
	// 移除事件监听
	uni.$off('refreshGroupList', handleRefreshGroupList);
});

// 创建群聊
const GocreateGroup = async () => {
	uni.navigateTo({
		url: '/pages/createGroup/createGroup'
	})
}

// 陪跑标准
const goToRunStandard = () => {
	uni.navigateTo({
		url: '/pages/runStandard/runStandard'
	})
}

const getUserData = async () => {
	const ress = await getUserinfo()
	if (ress.code === 0) {
		userinfo.value = ress.data.res // 同步数据到userinfo
		// 是陪跑导师
		if (userinfo.value.partner_id === 5) {
			tabList.value = [{
				name: '基本信息'
			}, {
				name: '服务记录'
			}, {
				name: '陪跑者'
			}]
		} else {
			tabList.value = [{
				name: '基本信息'
			}, {
				name: '服务记录'
			}]
		}
	}
}

// 发布活动
const publishActivity = () => {
	uni.navigateTo({
		url: '/pages/organizeActivities/organizeActivities'
	})
}

// 编辑服务信息
const editServiceInfo = () => {
	uni.navigateTo({
		url: '/pages/editInfo/editInfo'
	})
}

// 查看明细
const goToDetail = (type) => {
	if (type === 'beans') {
		uni.navigateTo({
			url: '/pages/legumesDetail/legumesDetail'
		})
	} else if (type === 'records') {
		uni.navigateTo({
			url: '/pages/inviteFriends/inviteFriends'
		})
	}
}

// 计算头像位置
const weatherStyle = computed(() => {
	if (!menuButtonInfo.value) return {};
	return {
		marginRight: (menuButtonInfo.value.width + 10) + 'px'
	}
})

// 跳转设置
const goToSetup = () => {
	uni.navigateTo({
		url: '/pages/setup/setup'
	})
}

const agree = () => {
	tipShow.value = false
	// 请求接口同意宣誓
	uni.navigateTo({
		url: '/pages/users/editUserInfo/editUserInfo'
	})
}

const clickTab = (item, index) => {
	tabIndex.value = index
}

// 获取系统信息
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
			const buttonInfo = uni.getMenuButtonBoundingClientRect();
			menuButtonInfo.value = buttonInfo;
			// #endif
		}
	});
	// #endif
}

// 跳转消息中心
const goToMessageCenter = () => {
	uni.navigateTo({
		url: '/pages/messageCenter/messageCenter'
	})
}

onPageScroll((res) => {
	scrollTop.value = res.scrollTop
})

const headerBackgroundColor = computed(() => {
	// 计算透明度，最大滚动距离为40，将滚动距离映射到0-1的透明度范围
	const opacity = Math.min(scrollTop.value / 40, 1);
	if (scrollTop.value > 40) {
		return `linear-gradient(180deg, rgba(255, 235, 228, ${opacity}) 0%, rgba(255, 247, 242, ${opacity}) 100%)`
	} else {
		return 'none'
	}
})

// 初始化窗口尺寸
onLoad(() => {
	getSystemInfo();
});

</script>

<style lang="scss">
.profile-container {
	// height: 100vh;
	background: linear-gradient(180deg, #FFEBE4 0%, #fff7f2 34%, #f9f9f9 43%);

	.profile-header {
		transition: all 0.3s;

		.profile-header-title {
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding: 20rpx 24rpx;

			.title {
				font-size: 34rpx;
				font-weight: bold;
			}

			.icon-box {
				display: flex;
				// align-items: center;
				.icon_badge {
					position: relative;
					.badge {
						position: absolute;
						top: 0;
						right: 0;
					}
				}

				.icon_h {
					width: 40rpx;
					height: 40rpx;
				}

				.line {
					width: 2rpx;
					height: 32rpx;
					background: #666363;
					margin: 0 24rpx;
				}
			}
		}
	}

	.user-box {
		background: #ffffff;
		border-radius: 16rpx;
		padding: 30rpx;
		margin-top: 44rpx;

		.user-info {
			display: flex;
			align-items: center;

			.avatar {
				width: 104rpx;
				height: 104rpx;
				border-radius: 50%;
			}

			.info {
				flex: 1;
				margin-left: 18rpx;

				.name-box {
					display: flex;
					align-items: center;
					margin-bottom: 12rpx;

					.nickname {
						font-size: 32rpx;
						font-weight: bold;
						color: #333;
						margin-right: 12rpx;
					}

					.job-title {
						font-size: 24rpx;
						color: #666;
					}
				}

				.user-meta {
					font-size: 24rpx;
					color: #999;
				}
			}
			.publish-box {
				display: flex;
				flex-direction: column;
				gap: 10rpx;
				.publish-btn {
					padding: 8rpx 20rpx;
					background: #FC2642;
					border-radius: 22rpx;
					font-size: 24rpx;
					color: #FFFFFF;
				}
			}
		}
	}

	.stats-box {
		display: flex;
		background: #ffffff;
		border-radius: 16rpx;
		margin-top: 24rpx;

		.stats-item {
			flex: 1;
			display: flex;
			flex-direction: column;
			padding: 30rpx 50rpx;

			.stats-value {
				font-size: 36rpx;
				font-weight: 700;
				color: #333;
				margin-bottom: 8rpx;
			}

			.stats-label {
				font-size: 24rpx;
				font-weight: 400;
				color: #4e5969;
				margin-bottom: 16rpx;
			}

			.stats-link {
				font-size: 26rpx;
				font-weight: 400;
				color: #FC2642;
			}
		}

		.divider {
			width: 1rpx;
			background-color: #EEEEEE;
			margin: 20rpx 0;
		}
	}

	.tab-box {
		overflow: hidden;
		background: #ffffff;
		border-radius: 20rpx 20rpx 0 0;
		margin-top: 24rpx;
		min-height: 300rpx;

		.service-info {
			padding: 0 30rpx;

			.service-info-box {
				border-radius: 12rpx;
				box-shadow: 0rpx 6rpx 16rpx 0rpx rgba(226, 226, 226, 0.39);
				padding: 24rpx;
				margin-top: 20rpx;
			}

			.service-header {
				display: flex;
				justify-content: space-between;
				align-items: center;
				margin-bottom: 20rpx;
				padding-bottom: 24rpx;
				border-bottom: 1rpx solid #EEEEEE;

				.service-title-box {
					display: flex;
					align-items: center;

					.service-avatar {
						width: 100rpx;
						height: 100rpx;
						border-radius: 50%;
					}

					.service-title {
						margin-left: 16rpx;

						.service-name {
							font-size: 28rpx;
							font-weight: bold;
							color: #333;
							display: block;
						}

						.service-gender {
							font-size: 24rpx;
							color: #666;
						}
					}
				}

				.edit-btn {
					background: #f92d47;
					border-radius: 6rpx;
					padding: 8rpx 24rpx;
					font-size: 24rpx;
					font-weight: 400;
					color: #ffffff;
				}
			}

			.service-company {
				font-size: 28rpx;
				color: #333;
				margin-bottom: 16rpx;
			}

			.service-skills {
				font-size: 26rpx;
				color: #666;
				margin-bottom: 24rpx;
				line-height: 1.5;
			}

			.service-stats {
				background: #f7f7f8;
				border-radius: 12rpx;
				padding: 24rpx;
				display: flex;
				flex-direction: column;
				margin: 24rpx 0;

				.service-stat-item {
					display: flex;
					justify-content: space-between;
					align-items: center;
					border-bottom: 1rpx solid #EEEEEE;
					padding: 20rpx 0;

					.stat-label {
						width: 218rpx;
						font-size: 26rpx;
						color: #666;
					}

					.stat-value {
						flex: 1;
						font-size: 26rpx;
						color: #333;
						text-align: right;
					}

					.fee-values {
						flex: 1;
						display: flex;
						flex-direction: column;
						align-items: flex-end;
						gap: 16rpx;

						text {
							font-size: 26rpx;
							color: #333;
							line-height: 1.5;
						}
					}
				}
			}

			.fee-info {
				margin-bottom: 30rpx;

				.fee-item {
					display: flex;
					margin-bottom: 16rpx;

					.fee-label {
						font-size: 26rpx;
						color: #666;
						width: 120rpx;
					}

					.fee-value {
						font-size: 26rpx;
						color: #333;
					}
				}
			}

			.service-intro {
				padding: 24rpx 0;

				.intro-title {
					font-size: 30rpx;
					font-weight: bold;
					color: #333;
					margin-bottom: 20rpx;
					display: block;
				}
			}
		}
	}

	.run-standard-box {
		display: flex;
		align-items: center;
		padding: 0 24rpx 24rpx;
		gap: 24rpx;

		.run-standard-title {
			background: #f92d47;
			border-radius: 6rpx;
			color: #ffffff;
			font-size: 24rpx;
			padding: 8rpx 24rpx;
		}

		.run-standard-text {
			background: #f2f2f2;
			border-radius: 6rpx;
			font-size: 24rpx;
			color: #666;
			padding: 8rpx 24rpx;
		}

	}
}

.popup-content {
	padding: 30rpx;
	width: 600rpx;
	max-height: 80vh;
	box-sizing: border-box;

	.popup-title {
		font-size: 36rpx;
		font-weight: bold;
		text-align: center;
		margin-bottom: 30rpx;
		color: #333333;
	}

	.popup-text {
		font-size: 28rpx;
		line-height: 1.8;
		color: #333333;
		margin-bottom: 40rpx;
		text-align: justify;
	}

	.confirm-container {
		margin: 0 auto;
		width: 100%;

		.confirm-button {
			width: 100%;
			height: 90rpx;
			line-height: 90rpx;
			text-align: center;
			border-radius: 45rpx;
			background-color: #FC2642;
			color: #FFFFFF;
			font-size: 30rpx;
			font-weight: 500;
			border: none;
		}
	}
}
</style>
