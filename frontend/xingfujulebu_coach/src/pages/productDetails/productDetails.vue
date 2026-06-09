<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-23 14:58:14
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-06-26 10:15:05
 * @FilePath: /xingfujulebu_app/src/pages/complete/productDetails/productDetails.vue
 * @Description: 商品详情页面
-->

<template>
  <view class="product-detail-container">
    <!-- 商品图片 -->
    <view class="product-banner">
      <image class="product-image" :src="productInfo.cover" mode="heightFix">
      </image>
    </view>

    <!-- 商品信息 -->
    <view class="product-info">
      <view class="product-name">{{ productInfo.name || '商品名称' }}</view>
      <view class="product-price">
        <text class="price-value">{{ formatFenToYuan(productInfo.price) || 0.00 }}</text>
        <text class="price-unit">幸福豆</text>

        <!-- 数量选择器 -->
        <view class="quantity-selector">
          <view class="quantity-btn minus" @click="decreaseQuantity">
            <text>-</text>
          </view>
          <view class="quantity-value">{{ quantity }}</view>
          <view class="quantity-btn plus" @click="increaseQuantity">
            <text>+</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 商品详情 -->
    <view class="detail-section">
      <view class="section-title">
        <Title title="商品详情"></Title>
      </view>
      <view class="detail-content">
        <rich-text :nodes="productInfo.detail || defaultDescription"></rich-text>
      </view>
    </view>

    <!-- 底部结算区 -->
    <view class="bottom-bar">
      <view class="bottom-bar-left">
        <view class="total-price">
          <text>共计 </text>
          <text class="total-value">{{ formatFenToYuan(totalPrice) }}</text>
          <text>幸福豆</text>
        </view>
        <view class="user-balance">当前剩余{{ formatFenToYuan(userBalance) }}幸福豆</view>
      </view>
      <view class="exchange-btn" v-if="userBalance >= totalPrice" @click="exchangeProduct">
        立即兑换
      </view>
      <view class="exchange-btn-disabled" v-if="userBalance < totalPrice">
        幸福豆余额不足
      </view>
    </view>

    <!-- 安全区域占位 -->
    <view class="safe-area-bottom"></view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { getGoodsDetail } from '@/api/index';
import { formatFenToYuan } from '@/utils/index';
import { onLoad } from '@dcloudio/uni-app';

// 状态栏高度
const statusBarHeight = ref(20);

// 商品信息
const productInfo = ref({});

// 商品数量
const quantity = ref(1);

// 用户幸福豆余额
const userBalance = ref(0);

// 默认描述
const defaultDescription = `暂无内容`;

// 计算总价
const totalPrice = computed(() => {
  return (productInfo.value.price || 499) * quantity.value;
});

// 初始化数据
onLoad((options) => {
  const id = options.id;
  if (id) {
    productInfo.value.id = id;
    // 根据ID获取商品详情
    getProductInfo(id);
  }
});

// 获取商品信息
const getProductInfo = async (productId) => {
  // 模拟获取商品信息
  const res = await getGoodsDetail(productId);
  if(res.code === 0) {
    productInfo.value = res.data.detail;
    userBalance.value = res.data.wallet;
  }
};

// 增加数量
const increaseQuantity = () => {
  quantity.value += 1;
};

// 减少数量
const decreaseQuantity = () => {
  if (quantity.value > 1) {
    quantity.value -= 1;
  }
};

// 兑换商品
const exchangeProduct = () => {
  uni.navigateTo({
    url: '/pages/orderConfirmation/orderConfirmation?productId=' + productInfo.value.id + '&quantity=' + quantity.value
  });
};

// 返回上一页
const goBack = () => {
  uni.navigateBack();
};

// 获取上一页传递的参数
function getOpenerEventChannel() {
  try {
    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1];
    return currentPage.getOpenerEventChannel();
  } catch (e) {
    return {
      on: () => {}
    };
  }
}

// 获取URL参数
uni.getQueryParam = function(name) {
  try {
    const url = window.location.href;
    const pattern = new RegExp("[?&]" + name + "=([^&]+)", "g");
    const matcher = pattern.exec(url);
    const items = matcher ? matcher[1] : null;
    return items ? decodeURIComponent(items) : null;
  } catch (e) {
    // 小程序环境
    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1];
    const options = currentPage.options;
    return options[name];
  }
};
</script>

<style lang="scss" scoped>
.product-detail-container {
  min-height: 100vh;
  background-color: #FAFAFA;
  padding-bottom: calc(140rpx + env(safe-area-inset-bottom));
}

// 导航栏
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 88rpx;
  background-color: #FF3141;
  color: #FFFFFF;
  padding: 0 30rpx;
  
  .navbar-left {
    width: 60rpx;
    height: 60rpx;
    display: flex;
    align-items: center;
    
    .back-icon {
      width: 36rpx;
      height: 36rpx;
    }
  }
  
  .navbar-title {
    font-size: 34rpx;
    font-weight: 500;
  }
  
  .navbar-right {
    width: 60rpx;
  }
}

.product-banner {
  width: 100vw;
  height: 500rpx;
  background-color: #f5f5f5;
  overflow: hidden;
  .product-image {
    width: 100%;
    height: 100%;
  }
}

// 商品信息
.product-info {
  background-color: #FFFFFF;
  padding: 24rpx 30rpx;
  
  .product-name {
    font-size: 32rpx;
    font-weight: 500;
    color: #333333;
    margin-bottom: 20rpx;
  }
  
  .product-price {
    display: flex;
    align-items: center;
    
    .price-value {
      font-size: 42rpx;
      color: #FF3141;
      font-weight: bold;
    }
    
    .price-unit {
      font-size: 24rpx;
      color: #999999;
      margin-left: 4rpx;
    }
    
    .quantity-selector {
      margin-left: auto;
      display: flex;
      align-items: center;
      
      .quantity-btn {
        width: 60rpx;
        height: 60rpx;
        background-color: #F5F5F5;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 4rpx;
        font-size: 32rpx;
        
        &.minus {
          color: #999999;
        }
        
        &.plus {
          color: #333333;
        }
      }
      
      .quantity-value {
        width: 80rpx;
        text-align: center;
        font-size: 30rpx;
      }
    }
  }
}

// 详情区域
.detail-section {
  margin-top: 20rpx;
  background-color: #FFFFFF;
  padding: 24rpx 30rpx;
  
  .section-title {
    font-size: 28rpx;
    font-weight: 500;
    padding-bottom: 20rpx;
    border-bottom: 1rpx solid #f6f6f6;
  }
  
  .detail-content {
    margin-top: 20rpx;
    padding-bottom: 40rpx;
  }
}

// 详情图片
.detail-image {
  width: 100%;
  height: auto;
  margin-top: 20rpx;
}

// 详情文字
.detail-text {
  background-color: #FFFFFF;
  padding: 24rpx 30rpx;
  font-size: 28rpx;
  color: #666666;
  line-height: 1.6;
}

// 底部结算区
.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  height: 100rpx;
  background-color: #FFFFFF;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 30rpx calc(24rpx + env(safe-area-inset-bottom));
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
  .bottom-bar-left {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 16rpx;
  }
  
  .total-price {
    font-size: 28rpx;
    color: #666666;
    
    .total-value {
      font-size: 36rpx;
      font-weight: bold;
      color: #FF3141;
    }
  }
  
  .user-balance {
    font-size: 24rpx;
    color: #999999;
  }
  
  .exchange-btn {
    margin-left: auto;
    width: 240rpx;
    height: 80rpx;
    line-height: 80rpx;
    background-color: #FF3141;
    color: #FFFFFF;
    text-align: center;
    border-radius: 8rpx;
    font-size: 30rpx;
  }
  .exchange-btn-disabled {
    color: #ffffff;
    background: #4e5969;
    border-radius: 8rpx;
    padding: 24rpx 70rpx;
    font-size: 30rpx;
    text-align: center;
  }
}

// 安全区域
.safe-area-bottom {
  height: constant(safe-area-inset-bottom);
  height: env(safe-area-inset-bottom);
  background-color: #FFFFFF;
}
</style>
