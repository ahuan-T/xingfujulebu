<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-06-09 13:53:06
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-06-10 16:59:35
 * @FilePath: /xingfujulebu_coach/src/pages/modifyGroupName/modifyGroupName.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <view class="modify-group-name-container">
    <!-- 表单区域 -->
    <view class="form-section">
      <view class="form-label">群聊名称</view>
      <input class="form-input" v-model="groupName" placeholder="请输入群聊名称" maxlength="30" @input="onInput" />
      <view class="input-tip">最多30个字符</view>
    </view>

    <!-- 底部按钮 -->
    <view class="footer-bar">
      <view class="save-btn" :class="{ disabled: !isValid }" :disabled="!isValid" @click="onSave">
        保存
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import im from '@/libs/im.js';
import { onLoad } from '@dcloudio/uni-app';
import { updateGroupName } from '@/api/index.js';
const groupName = ref('');
const originalName = ref('');
const groupId = ref('');

// 验证群名称是否有效
const isValid = computed(() => {
  return groupName.value.trim() && 
         groupName.value !== originalName.value && 
         groupName.value.length <= 30;
});

// 输入处理
const onInput = (e) => {
  const value = e.detail.value;
  if (value.length > 30) {
    groupName.value = value.slice(0, 30);
  }
};

// 保存群名称
const onSave = async () => {
  if (!isValid.value) return;
  
  try {
    uni.showLoading({ title: '保存中...' });
    
    // 调用IM SDK修改群名称
    const IM_res = await im.updateGroupProfile(groupId.value, groupName.value);
    if(IM_res.code === 0) {
      const app_res = await updateGroupName({
        group_id: groupId.value,
        group_name: groupName.value
      });
      if(app_res.code === 0) {
        uni.showToast({ 
          title: '修改成功', 
          icon: 'success',
          duration: 1500
        });
        // 延迟返回，让用户看到成功提示
        setTimeout(() => {
          uni.navigateBack();
        }, 1500);   
      } else {
        uni.showToast({ 
          title: app_res.message || '修改失败', 
          icon: 'none' 
        });
      }
    }
    uni.hideLoading();
  } catch (e) {
    uni.showToast({ 
      title: '修改失败，请重试', 
      icon: 'none' 
    });
  } finally {
    uni.hideLoading();
  }
};

onLoad((options) => {
  // 从路由参数获取群ID
  const { group_id, group_name } = options;
  if(group_id) {
    groupId.value = group_id;
  }
  if(group_name) {
    groupName.value = group_name;
  }
});
</script>

<style lang="scss" scoped>
.modify-group-name-container {
  min-height: 100vh;
  background: #fff;
  display: flex;
  flex-direction: column;
  
  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 24rpx;
    border-bottom: 1rpx solid #f5f5f5;
    
    .back-btn {
      width: 48rpx;
      height: 48rpx;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .page-title {
      font-size: 32rpx;
      font-weight: 500;
      color: #333;
    }
    
    .placeholder {
      width: 48rpx;
    }
  }
  
  .form-section {
    padding: 32rpx 24rpx;
    
    .form-label {
      font-size: 28rpx;
      color: #1d2129;
      margin-bottom: 12rpx;
    }
    
    .form-input {
      background: #f8f8f8;
      border-radius: 12rpx;
      font-size: 28rpx;
      color: #333;
      padding: 24rpx;
      border: none;
      margin-bottom: 8rpx;
    }
    
    .input-tip {
      font-size: 24rpx;
      color: #999;
    }
  }
  
  .footer-bar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    background: #fff;
    box-shadow: 0 -2rpx 8rpx rgba(235, 235, 235, 0.10);
    padding: 32rpx 24rpx calc(32rpx + env(safe-area-inset-bottom)) 24rpx;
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
      
      &.disabled {
        background: #f5f5f5;
        color: #999;
      }
    }
  }
}
</style>
