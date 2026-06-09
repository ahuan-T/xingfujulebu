<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-14 10:16:23
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-06-10 16:52:31
 * @FilePath: /xingfujulebu_app/src/pages/agreement/agreement.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <view class="agreement-page">
    <view class="agreement-page-content">
      <mp-html :content="agreementContent"></mp-html>
    </view>
    <view class="agreement-page-footer" v-if="type == 'commitmentLetter'">
      <view class="agreement-page-footer-button" @click="confirmAgreement">
        <text>已阅读，确认签署</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import mpHtml from '@/components/mp-html/mp-html.vue';
import { onLoad } from '@dcloudio/uni-app';
import { ref } from 'vue';
import { getAgreement } from '@/api/public';

const agreementContent = ref('');
const type = ref('');

onLoad((options) => {
  type.value = options.type;
  let title = '';
  // 修改标题
  switch (type.value) {
    case 'commitmentLetter':
      title = '承诺书';
      break;
    case 'userAgreement':
      title = '用户注册协议';
      break;
    case 'privacyAgreement':
      title = '隐私协议';
      break;
    case 'aboutUs':
      title = '关于我们';
      break;
    case 'contactUs':
      title = '联系我们';
      break;
    case 'xinfudouGetRules':
      title = '幸福豆获取规则';
      break;
    case 'memberChargeRules':
      title = '会员收费说明';
      break;
    case 'inviteRules':
      title = '邀请规则';
      break;
    case 'vipAgreement':
      title = '会员协议';
      break;
    case 'myJob':
      title = '我的职责';
      break;
  }
  uni.setNavigationBarTitle({
    title: title || '协议'
  });
  // 获取协议
  getAgreementData();
})

const getAgreementData = async () => {
  const res = await getAgreement({
    label: type.value
  })
  if(res.code === 0) {
    agreementContent.value = res.data;
  } else {
    uni.showToast({
      title: res.message,
      icon: 'none'
    })
  }
}

// 确认协议
const confirmAgreement = () => {
  uni.showToast({
    title: '已阅读，确认签署',
    icon: 'none'
  })
  uni.navigateBack();
}

</script>

<style lang="scss" scoped>
  .agreement-page-content {
    padding: 20rpx;
  }
  .agreement-page-footer {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 24rpx 30rpx calc(20rpx + env(safe-area-inset-bottom));
    background: #ffffff;
    box-shadow: 0rpx 0rpx 12rpx 0rpx rgba(238, 239, 241, 0.50);
    .agreement-page-footer-button {
      height: 90rpx;
      line-height: 90rpx;
      text-align: center;
      background: #f92d47;
      color: #ffffff;
      font-size: 30rpx;
      border-radius: 8rpx;
    }
  }
</style>