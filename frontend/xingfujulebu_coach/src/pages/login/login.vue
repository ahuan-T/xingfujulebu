<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-02-28 16:17:09
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-10 16:00:54
 * @FilePath: /xingfujulebu_app/pages/login/login.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
	<view class="containers">
		<view class="login-container">
			<text class="title">欢迎来到幸福俱乐部</text>
			<text class="subtitle" v-if="!isPhoneLogin">新手机号将自动注册</text>
			<text class="subtitle" v-else>验证码登录</text>
		</view>
		<view class="login-button-container" v-if="!isPhoneLogin">
			<button class="wechat-button" @click="openWechatLogin">微信授权登录</button>
			<button class="phone-button" @click="toggleLogin">手机验证登录</button>
		</view>
		<view class="login-button-container" v-if="isPhoneLogin">
			<u-input class="input" type="number" placeholder="请输入手机号" v-model="phoneNumber" />
			<view class="input-with-button">
				<u-input class="input" type="number" v-model="code" placeholder="请输入验证码" placeholderStyle="color: #666;">
					<template #suffix>
						<button class="code-button" @click="getCode" :disabled="countdown > 0">
							{{ countdown > 0 ? `${countdown}秒后重试` : '获取验证码' }}
						</button>
					</template>
				</u-input>
			</view>
			<view class="login-button" @click="phoneLogin">登录</view>
			<view class="tips-button" @click="toggleLogin">微信登录</view>
		</view>
		<view class="agreement">
			<u-checkbox-group>
				<u-checkbox :checked="checked" shape="circle" :icon-size="12" name="1" active-color="#FB5F36" icon-color="#FFF"
					:label-size="12" label="登录即代表阅读并同意" @change="checkboxChange"></u-checkbox>
			</u-checkbox-group>
			<text class="link" @click="goAgreement('userAgreement')">《用户注册协议》</text>
			<text>和</text>
			<text class="link" @click="goAgreement('privacyAgreement')">《隐私协议》</text>
		</view>
	</view>
</template>

<script setup>
import { ref } from 'vue';
import { getIMUserSig, importUser } from '@/api/index.js';
import { silenceAuth, sendSms, smsLogin, wechatLogin } from '@/api/public.js';
import { useUserStore } from '@/store/modules/user';
import { checkCode } from '@/utils/validate.js';
import im from '@/libs/im.js'
import Routine from '@/libs/routine.js';
const userStore = useUserStore();
const isPhoneLogin = ref(false);
const checked = ref(false);
const phoneNumber = ref(''); // 手机号
const code = ref(''); // 验证码
const countdown = ref(0);

const checkboxChange = (value) => {
	checked.value = value;
};

const toggleLogin = () => {
	isPhoneLogin.value = !isPhoneLogin.value;
};

// 微信授权登录
const openWechatLogin = async () => {
	try {
		if (!checked.value) {
			uni.showToast({
				title: '请先阅读并同意用户注册协议和隐私协议',
				icon: 'none'
			});
			return;
		}
		
		uni.showLoading({ title: '正在登录中' });
		
		// 获取微信登录code
	  uni.login({
			provider: 'weixin',
			success: async (res) => {
				const { openid, unionid } = res.authResult
				const app_res = await wechatLogin({ unionid: unionid, openid: openid });
				if (app_res.code === 0) {
					const { token, userinfo, uid } = app_res.data;
					userStore.LOGIN(token);
					userStore.SET_UID(uid);
					userStore.UPDATE_USERINFO(userinfo);
					const importUserRes = await importUser({
						 user_id:uid
					});
					if(importUserRes.code === 0) {
						im.init(uid);
					}
					uni.hideLoading();
					uni.showToast({
						title: '登录成功',
						icon: 'success',
						duration: 1500,
						success: () => {
							setTimeout(() => {	
								uni.switchTab({
									url: '/pages/home/home'
								});
							}, 500);
						}
					});
				} else {
					uni.hideLoading();
					uni.showToast({
						title: app_res.message || '登录失败',
						icon: 'none'
					});
				}
			}
		})
	} catch (error) {
		console.error('微信登录错误:', error);
		uni.hideLoading();
		uni.showToast({
			title: error.message || '登录失败，请重试',
			icon: 'none'
		});
	}
};

// 获取IM userSig
// const getIMUserSigData = async () => {
// 	const res = await getIMUserSig();
// 	if(res.code === 0) {
// 		return res.data.userSig
// 	}
// }

// 获取验证码
const getCode = async () => {
	if (phoneNumber.value === '') {
		uni.showToast({
			title: '请输入手机号',
			icon: 'none'
		});
		return;
	}
	const phoneRegex = /^1[3-9]\d{9}$/;
	if (!phoneRegex.test(phoneNumber.value)) {
		uni.showToast({
			title: '请输入正确的手机号',
			icon: 'none'
		});
		return;
	}
	if (countdown.value > 0) {
		return;
	}
	startCountdown();
	const res = await sendSms({
		phone: phoneNumber.value
	})
	console.log('发送验证码', res);
	if (res.code === 0) {
		uni.showToast({
			title: '验证码已发送',
			icon: 'none'
		});
	}
};

// 手机号登录
const phoneLogin = async () => {
	if (!checked.value) {
		uni.showToast({
			title: '请先阅读并同意用户注册协议和隐私协议',
			icon: 'none'
		});
		return;
	}
	if (phoneNumber.value === '') {
		uni.showToast({
			title: '请输入手机号',
			icon: 'none'
		});
		return;
	}
	if (code.value === '') {
		uni.showToast({
			title: '请输入验证码',
			icon: 'none'
		});
		return;
	}
	if (!checkCode(code.value)) {
		uni.showToast({
			title: '请输入正确的验证码',
			icon: 'none'
		});
		return;
	}
	uni.showLoading({ title: '正在登录中' });
	const res = await smsLogin({
		phone: phoneNumber.value,
		code: code.value
	})
	if (res.code === 0) {
		const { token, userinfo, uid } = res.data
		console.log('登录成功', res.data);
		userStore.LOGIN(token);
		userStore.SET_UID(uid);
		userStore.UPDATE_USERINFO(userinfo);
		const importUserRes = await importUser({
			user_id:uid
		});
		if(importUserRes.code === 0) {
			im.init(uid);
		} else {
			uni.showToast({
				title: importUserRes.message || '导入用户失败',
				icon: 'none'
			});
		}
		
		// 先隐藏loading
		uni.hideLoading();
		
		// 使用setTimeout确保hideLoading完成后再显示Toast和跳转
		setTimeout(() => {
			uni.showToast({
				title: '登录成功',
				icon: 'success',
				duration: 1500,
				success: () => {
					// Toast显示后再跳转
					setTimeout(() => {
						uni.switchTab({
							url: '/pages/home/home'
						});
					}, 500);
				}
			});
		}, 100);
	} else {
		uni.hideLoading();
		uni.showToast({
			title: res.message || '登录失败',
			icon: 'none'
		});
	}
}

// 跳转协议
const goAgreement = (type) => {
	uni.navigateTo({
		url: `/pages/agreement/agreement?type=${type}`
	});
};

// 倒计时
const startCountdown = () => {
	countdown.value = 60;
	const interval = setInterval(() => {
		if (countdown.value > 0) {
			countdown.value--;
		} else {
			clearInterval(interval);
		}
	}, 1000);
};
</script>

<style lang="scss" scoped>
.containers {
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	background: #ffffff;
	height: 100vh;
	padding: 24rpx;

	.login-container {
		display: flex;
		flex-direction: column;
		align-items: left;
		margin-top: 360rpx;

		.title {
			font-size: 42rpx;
			font-weight: bold;
			margin-bottom: 28rpx;
		}
		.subtitle {
			font-size: 30rpx;
			color: #666;
		}
	}

	.login-button-container {
		display: flex;
		flex-direction: column;
		font-size: 30rpx;
		gap: 34rpx;

		.input {
			// width: 100%;
			height: 44rpx;
			padding: 24rpx;
			background: #f6f7f8;
			border-radius: 16rpx;
			font-size: 28rpx;
		}

		.input-with-button {
			.code-button {
				background-color: transparent;
				color: #f44336;
				border: none;
				font-size: 24rpx;
			}
		}

		.login-button {
			background-color: #F92D47;
			color: white;
			padding: 26rpx;
			border-radius: 16rpx;
			text-align: center;
			margin-top: 150rpx;
		}
		.tips-button {
			text-align: center;
			color: #666;
		}

		.wechat-button {
			width: 100%;
			background-color: #f44336;
			color: white;
			padding: 26rpx;
			border-radius: 16rpx;
			text-align: center;
		}

		.phone-button {
			width: 100%;
			border: 1px solid #f44336;
			color: #f44336;
			padding: 26rpx;
			border-radius: 16rpx;
			text-align: center;
		}
	}
	.agreement {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		width: 100%;
		line-height: 30rpx;
		font-size: 24rpx;
		color: #666;
		margin-bottom: 84rpx;
	}
}

.link {
	color: #f44336;
	margin: 0 5px;
}
</style>
