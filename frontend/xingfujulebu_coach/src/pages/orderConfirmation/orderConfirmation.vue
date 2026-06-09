<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-23 15:44:13
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-06-10 16:24:51
 * @FilePath: /xingfujulebu_app/src/pages/complete/orderConfirmation/orderConfirmation.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <view class="confirmation-container">
    <!-- 商品信息区域 -->
    <view class="product-card">
      <image class="product-image" :src="productInfo.cover" mode="aspectFill"></image>
      <view class="product-info">
        <view class="product-name">{{ productInfo.name || '商品名称' }}</view>
        <view class="product-price-line">
          <view class="product-price">
            <text class="price-value">{{ formatFenToYuan(productInfo.price) || 0.00 }}</text>
            <text class="price-unit">幸福豆</text>
          </view>
          <view class="product-quantity">×{{ quantity }}</view>
        </view>
      </view>
    </view>

    <!-- 收货地址选择 -->
    <view class="address-selector" @click="selectAddress">
      <view class="address-label">收件地址</view>
      <view class="address-content">
        <view class="address-icon">
          <u-icon name="map-fill" color="#666666" size="40rpx"></u-icon>
        </view>
        <view class="address-info" v-if="selectedAddress">
          <view class="address-detail">{{ selectedAddress.address }} {{ selectedAddress.addressnumber }}</view>
          <view class="user-info">
            <text class="user-name">{{ selectedAddress.contacts }}</text>
            <text class="user-phone">{{ selectedAddress.phone }}</text>
          </view>
        </view>
        <view class="address-placeholder" v-else>
          <text>请选择收货地址</text>
        </view>
        <view class="address-arrow">
          <u-icon name="arrow-right" color="#CCCCCC" size="36rpx"></u-icon>
        </view>
      </view>
    </view>

    <!-- 底部结算区 -->
    <view class="bottom-bar">
      <view class="bottom-bar-left">
        <view class="total-price">
          <text>共计 </text>
          <text class="price-value">{{ formatFenToYuan(totalPrice) }}</text>
          <text>幸福豆</text>
        </view>
        <view class="balance-info">当前剩余{{ formatFenToYuan(userBalance) }}幸福豆</view>
      </view>
      <view class="exchange-btn" @click="confirmOrder">立即兑换</view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { getGoodsDetail, getDefaultAddress, createOrder } from '@/api/index';
import { formatFenToYuan } from '@/utils/index';
import { onLoad } from '@dcloudio/uni-app';

// 状态栏和头部高度
const statusBarHeight = ref(20);
const headerHeight = ref(88);

// 商品信息
const productInfo = ref({});

// 商品数量
const quantity = ref(1);

// 用户幸福豆余额
const userBalance = ref(0);

// 所选地址
const selectedAddress = ref({});

// 计算总价
const totalPrice = computed(() => {
  return (productInfo.value.price || 499) * quantity.value;
});

// 初始化
onLoad((options) => {
  const productId = options.productId;
  const quantityParam = options.quantity;
  if (productId) {
    getProductInfo(productId);
    getAddress();
    if (quantityParam) {
      quantity.value = Number(quantityParam);
    }
  }
  // 监听页面显示事件
  uni.$on('onShow', () => {
    // 检查本地存储是否有选择的地址数据
    try {
      const localAddress = uni.getStorageSync('selectedAddress');
      if (localAddress) {
        selectedAddress.value = JSON.parse(localAddress);
        // 清除本地存储的地址数据，避免重复使用
        uni.removeStorageSync('selectedAddress');
      }
    } catch (error) {
      console.error('读取本地存储的地址数据失败:', error);
    }
  });
})

// 获取默认地址
const getAddress = async () => {
  const res = await getDefaultAddress();
  if(res.code === 0) {
    selectedAddress.value = res.data.info;
  }
}

// 获取商品信息
const getProductInfo = async (productId) => {
  // 这里应该调用API获取商品信息
  const res = await getGoodsDetail(productId);
  if(res.code === 0) {
    productInfo.value = res.data.detail;
    userBalance.value = res.data.wallet;
  }
};

// 选择收货地址
const selectAddress = () => {
  uni.navigateTo({
    url: '/pages/selectAddress/selectAddress',
    events: {
      // 监听选择地址事件
      selectedAddress: (address) => {
        selectedAddress.value = address;
      }
    },
    success: () => {
      // 确保事件通道注册成功
      console.log('打开地址选择页面成功');
    }
  });
};

// 确认订单
const confirmOrder = () => {
  // 判断是否选择了地址
  if (!selectedAddress.value) {
    uni.showToast({
      title: '请选择收货地址',
      icon: 'none'
    });
    return;
  }
  
  // 判断余额是否足够
  if (userBalance.value < totalPrice.value) {
    uni.showToast({
      title: '幸福豆余额不足',
      icon: 'none'
    });
    return;
  }
  
  // 弹出确认框
  uni.showModal({
    title: '确认兑换',
    content: `确认使用${formatFenToYuan(totalPrice.value)}幸福豆兑换此商品吗？`,
    success: (res) => {
      if (res.confirm) {
        // 提交订单
        submitOrder();
      }
    }
  });
};

// 提交订单
const submitOrder = async () => {
  uni.showLoading({
    title: '提交中...'
  });

  const res = await createOrder({
    id: productInfo.value.id,
    address_id: selectedAddress.value.id,
    number: quantity.value
  });
  uni.hideLoading();
  if(res.code === 0) {
    uni.navigateTo({
      url: '/pages/exchangeSuccess/exchangeSuccess'
    });
  }
};

// 获取URL参数
function getQueryParam(name) {
  try {
    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1];
    const options = currentPage.options;
    return options[name];
  } catch (e) {
    console.error('Error getting query parameter:', e);
    return null;
  }
}
</script>

<style lang="scss" scoped>
.confirmation-container {
  min-height: 100vh;
  background-color: #F8F8F8;
}

// 导航栏
.navbar {
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #FF3141;
  color: #FFFFFF;
  position: relative;
  
  .navbar-left {
    position: absolute;
    left: 30rpx;
    top: 50%;
    transform: translateY(-50%);
    width: 60rpx;
    height: 60rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    padding-top: calc(var(--status-bar-height) / 2);
    
    .back-icon {
      width: 36rpx;
      height: 36rpx;
    }
  }
  
  .navbar-title {
    font-size: 34rpx;
    font-weight: 500;
    padding-top: calc(var(--status-bar-height) / 2);
  }
  
  .navbar-right {
    width: 60rpx;
  }
}

// 商品卡片
.product-card {
  margin: 24rpx;
  background-color: #FFFFFF;
  padding: 24rpx;
  display: flex;
  border-radius: 8rpx;
  
  .product-image {
    width: 154rpx;
    height: 154rpx;
    border-radius: 12rpx;
    background-color: #F5F5F5;
  }
  
  .product-info {
    flex: 1;
    margin-left: 24rpx;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    
    .product-name {
      font-size: 28rpx;
      color: #333333;
      line-height: 1.4;
    }
    
    .product-price-line {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .product-price {
      display: flex;
      align-items: baseline;
      
      .price-value {
        font-size: 36rpx;
        color: #FF3141;
        font-weight: bold;
      }
      
      .price-unit {
        font-size: 24rpx;
        color: #666666;
        margin-left: 4rpx;
      }
    }
    
    .product-quantity {
      font-size: 28rpx;
      color: #333333;
    }
  }
}

// 地址选择器
.address-selector {
  margin: 24rpx;
  background-color: #FFFFFF;
  padding: 30rpx;
  border-radius: 8rpx;
  
  .address-label {
    font-size: 28rpx;
    color: #333333;
    margin-bottom: 20rpx;
  }
  
  .address-content {
    display: flex;
    align-items: flex-start;
    
    .address-icon {
      margin-right: 16rpx;
      margin-top: 4rpx;
    }
    
    .address-info {
      flex: 1;
      
      .address-detail {
        font-size: 30rpx;
        font-weight: 500;
        color: #333333;
        margin-bottom: 12rpx;
      }
      
      .user-info {
        font-size: 26rpx;
        color: #666666;
        
        .user-name {
          margin-right: 20rpx;
        }
      }
    }
    
    .address-placeholder {
      flex: 1;
      font-size: 28rpx;
      color: #999999;
    }
    
    .address-arrow {
      margin-left: 10rpx;
      display: flex;
      align-items: center;
    }
  }
}

// 底部结算区
.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #FFFFFF;
  padding: 24rpx 30rpx calc(24rpx + env(safe-area-inset-bottom));
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1rpx solid #F0F0F0;
  
  .bottom-bar-left {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
  }
  
  .total-price {
    font-size: 28rpx;
    color: #333333;
    
    .price-value {
      font-size: 32rpx;
      font-weight: bold;
      color: #FF3141;
    }
  }
  
  .balance-info {
    font-size: 24rpx;
    color: #999999;
  }
  
  .exchange-btn {
    width: 200rpx;
    height: 80rpx;
    line-height: 80rpx;
    background-color: #FF3141;
    color: #FFFFFF;
    text-align: center;
    border-radius: 8rpx;
    font-size: 28rpx;
  }
}
</style>
