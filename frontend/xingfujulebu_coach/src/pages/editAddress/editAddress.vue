<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-23 16:20:10
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-04-23 16:20:10
 * @Description: 地址编辑页面
-->

<template>
  <view class="edit-address-container">
    <!-- 表单区域 -->
    <view class="form-container">
      <!-- 页面标题 -->
      <view class="page-title-row">
        <view class="back-btn" @click="navigateBack">
          <u-icon name="arrow-left" size="24" color="#333"></u-icon>
        </view>
        <view class="page-title">{{ isEdit ? '编辑地址' : '新增地址' }}</view>
        <view class="placeholder"></view>
      </view>
      
      <!-- 收货人 -->
      <view class="form-item">
        <text class="item-label">收货人</text>
        <input 
          class="item-input" 
          v-model="addressForm.name" 
          placeholder="请输入收货人姓名"
          maxlength="10"
        />
      </view>
      
      <!-- 电话 -->
      <view class="form-item">
        <text class="item-label">电话</text>
        <input 
          class="item-input" 
          v-model="addressForm.phone" 
          placeholder="请输入联系电话"
          type="number"
          maxlength="11"
        />
      </view>
      
      <!-- 所在地区 -->
      <view class="form-item" @click="openRegionPicker">
        <text class="item-label">所在地区</text>
        <view class="item-value">
          <text class="value-text">{{ addressForm.region || '请选择所在地区' }}</text>
          <u-icon name="arrow-right" size="24" color="#999999"></u-icon>
        </view>
      </view>
      
      <!-- 详细地址 -->
      <view class="form-item">
        <text class="item-label">详细地址</text>
        <textarea 
          class="item-textarea" 
          v-model="addressForm.addressDetail" 
          placeholder="请输入详细地址信息，如街道、门牌号、小区、楼栋号、单元等"
          maxlength="100"
        ></textarea>
      </view>
      
      <!-- 设为默认地址 -->
      <view class="form-item switch-item">
        <text class="item-label">设为默认地址</text>
        <u-radio 
          name="defaultAddress" 
          v-model="addressForm.isDefault" 
          activeColor="#FF3141"
        ></u-radio>
      </view>
    </view>
    
    <!-- 底部按钮 -->
    <view class="bottom-bar">
      <button class="save-btn" @click="saveAddress">保存</button>
    </view>
    
    <!-- 地区选择器 -->
    <u-picker
      v-model="showRegionPicker"
      :columns="[provinces, cities, districts]"
      @change="onRegionChange"
      @confirm="onRegionConfirm"
    ></u-picker>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';

// 是否为编辑模式
const isEdit = ref(false);

// 地址表单
const addressForm = reactive({
  name: '',
  phone: '',
  region: '',
  province: '',
  city: '',
  district: '',
  addressDetail: '',
  isDefault: false
});

// 地区选择器
const showRegionPicker = ref(false);
const provinces = ref(['北京', '上海', '广东', '江苏', '浙江']);
const cities = ref(['北京市', '上海市', '广州市', '深圳市', '南京市']);
const districts = ref(['朝阳区', '海淀区', '东城区', '西城区', '丰台区']);

// 选中的地区索引
const regionIndexes = ref([0, 0, 0]);

// 生命周期钩子
onMounted(() => {
  // 获取可能传递过来的编辑数据
  const eventChannel = getOpenerEventChannel();
  if (eventChannel) {
    eventChannel.on('editAddressData', (data) => {
      if (data) {
        isEdit.value = true;
        
        // 填充表单数据
        addressForm.name = data.name || '';
        addressForm.phone = data.phone || '';
        
        // 解析详细地址
        if (data.detail) {
          const parts = data.detail.split(' ');
          if (parts.length >= 3) {
            addressForm.province = parts[0];
            addressForm.city = parts[1];
            addressForm.district = parts[2];
            addressForm.region = `${parts[0]} ${parts[1]} ${parts[2]}`;
            addressForm.addressDetail = parts.slice(3).join(' ');
          } else {
            addressForm.addressDetail = data.detail;
          }
        }
        
        addressForm.isDefault = data.selected || false;
      }
    });
  }
});

// 打开地区选择器
const openRegionPicker = () => {
  showRegionPicker.value = true;
};

// 地区选择器变化
const onRegionChange = (e) => {
  regionIndexes.value = e.indexs;
};

// 地区选择器确认
const onRegionConfirm = (e) => {
  const { value, indexs } = e;
  
  addressForm.province = value[0];
  addressForm.city = value[1];
  addressForm.district = value[2];
  addressForm.region = value.join(' ');
};

// 保存地址
const saveAddress = () => {
  // 表单验证
  if (!addressForm.name) {
    return uni.showToast({
      title: '请输入收货人姓名',
      icon: 'none'
    });
  }
  
  if (!addressForm.phone) {
    return uni.showToast({
      title: '请输入联系电话',
      icon: 'none'
    });
  }
  
  if (!/^1\d{10}$/.test(addressForm.phone)) {
    return uni.showToast({
      title: '请输入正确的手机号码',
      icon: 'none'
    });
  }
  
  if (!addressForm.region) {
    return uni.showToast({
      title: '请选择所在地区',
      icon: 'none'
    });
  }
  
  if (!addressForm.addressDetail) {
    return uni.showToast({
      title: '请输入详细地址',
      icon: 'none'
    });
  }
  
  // 构建完整地址
  const completeAddress = {
    name: addressForm.name,
    phone: addressForm.phone,
    detail: `${addressForm.region} ${addressForm.addressDetail}`,
    selected: addressForm.isDefault
  };
  
  // 通知上一页
  const eventChannel = getOpenerEventChannel();
  if (eventChannel) {
    eventChannel.emit('savedAddress', completeAddress);
  }
  
  // 提示成功
  uni.showToast({
    title: '保存成功',
    icon: 'success',
    duration: 1500,
    success: () => {
      setTimeout(() => {
        uni.navigateBack();
      }, 1500);
    }
  });
};

// 导航返回
const navigateBack = () => {
  uni.navigateBack();
};
</script>

<style lang="scss" scoped>
.edit-address-container {
  min-height: 100vh;
  background-color: #F8F8F8;
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

.form-container {
  margin: 20rpx;
  background-color: #FFFFFF;
  border-radius: 16rpx;
  overflow: hidden;
}

.page-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx;
  
  .back-btn {
    width: 60rpx;
    height: 60rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .page-title {
    flex: 1;
    font-size: 36rpx;
    font-weight: 500;
    text-align: center;
  }
  
  .placeholder {
    width: 60rpx;
  }
}

.form-item {
  padding: 30rpx;
  border-bottom: 1rpx solid #F5F5F5;
  
  .item-label {
    font-size: 30rpx;
    color: #333333;
    margin-bottom: 20rpx;
    display: block;
  }
  
  .item-input {
    width: 100%;
    height: 80rpx;
    font-size: 30rpx;
    color: #333333;
  }
  
  .item-value {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 80rpx;
    
    .value-text {
      font-size: 30rpx;
      color: #333333;
    }
  }
  
  .item-textarea {
    width: 100%;
    height: 180rpx;
    font-size: 30rpx;
    color: #333333;
  }
  
  &.switch-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    
    .item-label {
      margin-bottom: 0;
    }
  }
}

.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 20rpx 30rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background-color: #FFFFFF;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
  
  .save-btn {
    width: 100%;
    height: 90rpx;
    line-height: 90rpx;
    background-color: #FF3141;
    color: #FFFFFF;
    font-size: 32rpx;
    font-weight: 500;
    border-radius: 45rpx;
  }
}
</style> 