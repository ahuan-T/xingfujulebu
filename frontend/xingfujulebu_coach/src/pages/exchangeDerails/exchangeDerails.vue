<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-24 13:40:49
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-06-26 17:36:06
 * @FilePath: /xingfujulebu_app/src/pages/complete/exchangeDerails/exchangeDerails.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <view class="exchange-detail-container">
    <!-- 商品信息区域 -->
    <view class="product-section">
      <view class="product-card" @click="haredgoodDerails()">
        <image class="product-image" :src="orderDetail.good?.cover" mode="aspectFill"></image>
        <view class="product-info">
          <view class="product-header">
            <view class="product-name">{{ orderDetail.good?.name }}</view>
            <view class="delivery-status">{{ orderDetail.express_type_name }}</view>
          </view>
          <view class="price-info">
            <text class="price-value">{{ formatFenToYuan(orderDetail.price) }}</text>
            <text class="price-unit">幸福豆</text>
          </view>
          <view class="exchange-time">兑换时间：{{ orderDetail.createtime }}</view>
          <view class="product-quantity">×{{ orderDetail.num }}</view>
        </view>
      </view>
    </view>

    <!-- 快递信息区域（已发货状态才显示） -->
    <view class="delivery-section" v-if="orderDetail.express_type !== 0">
      <view class="delivery-item">
        <view class="item-label">快递单号</view>
        <view class="item-content">
          <text>{{ orderDetail.express_number }}</text>
          <view class="copy-btn" @click="copyTrackingNumber">
            <image src="@/static/images/copy.png" mode="aspectFill"></image>
          </view>
        </view>
      </view>
      <view class="delivery-item">
        <view class="item-label">快递名称</view>
        <view class="item-content">{{ orderDetail.express_company }}</view>
      </view>
    </view>

    <!-- 提示信息 -->
    <view class="notice-section">
      <view class="notice-icon">
        <u-icon name="info-circle-fill" color="#FF3141" size="40rpx"></u-icon>
      </view>
      <view class="notice-content" v-if="orderDetail.express_type !== 0">
        注：您兑换的商品已发货，请按照以上快递信息进行查询，注意查收
      </view>
      <view class="notice-content" v-else>
        注：您兑换的商品正在准备中，我们将尽快为您发货，请耐心等待
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { getOrderDetail } from '@/api/index';
import { formatFenToYuan } from '@/utils/index';
import { onLoad } from '@dcloudio/uni-app';
const route = useRoute();

// 订单详情
const orderDetail = ref({});

// 初始化
onLoad((options) => {
  const id = options.id;
  if (id) {
    orderDetail.value.id = id;
    // 根据ID获取订单详情
    getOrderDetailData(id);
  }
});

const haredgoodDerails = () => {
  uni.navigateTo({
    url: `/pages/productDetails/productDetails?id=${orderDetail.value.goods_id}`
  });
}

// 获取订单详情
const getOrderDetailData = async (id) => {
  // 模拟API请求获取订单详情
  // 实际开发中应该调用后端接口
  console.log('获取订单详情：', id);
  const res = await getOrderDetail(id);
  if(res.code === 0) {
    orderDetail.value = res.data.detail;
  }
};

// 复制快递单号
const copyTrackingNumber = () => {
  uni.setClipboardData({
    data: orderDetail.value.express_number,
    success: () => {
      uni.showToast({
        title: '已复制单号',
        icon: 'none'
      });
    }
  });
};
</script>

<style lang="scss" scoped>
.exchange-detail-container {
  min-height: 100vh;
  background-color: #F8F8F8;
  padding: 30rpx;
  
  // 商品信息区域
  .product-section {
    background-color: #FFFFFF;
    border-radius: 16rpx;
    padding: 30rpx;
    margin-bottom: 30rpx;
    box-shadow: 0rpx 6rpx 12rpx 0rpx rgba(235, 235, 235, 0.30);
    
    .product-card {
      display: flex;
      
      .product-image {
        width: 154rpx;
        height: 154rpx;
        border-radius: 12rpx;
        background-color: #F5F5F5;
      }
      
      .product-info {
        flex: 1;
        margin-left: 20rpx;
        position: relative;
        
        .product-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 16rpx;
          
          .product-name {
            font-size: 28rpx;
            color: #333333;
            flex: 1;
          }
          
          .delivery-status {
            font-size: 26rpx;
            color: #666666;
          }
        }
        
        .price-info {
          display: flex;
          align-items: baseline;
          margin-bottom: 16rpx;
          
          .price-value {
            font-size: 32rpx;
            color: #FF3141;
            font-weight: bold;
          }
          
          .price-unit {
            font-size: 24rpx;
            color: #999999;
            margin-left: 4rpx;
          }
        }
        
        .exchange-time {
          font-size: 24rpx;
          color: #999999;
        }
        
        .product-quantity {
          position: absolute;
          bottom: 0;
          right: 0;
          font-size: 28rpx;
          color: #333333;
        }
      }
    }
  }
  
  // 快递信息区域
  .delivery-section {
    background-color: #FFFFFF;
    border-radius: 16rpx;
    padding: 0 30rpx;
    margin-bottom: 30rpx;
    box-shadow: 0rpx 6rpx 12rpx 0rpx rgba(235, 235, 235, 0.30);
    
    .delivery-item {
      display: flex;
      align-items: center;
      padding: 20rpx 0;
      border-bottom: 1rpx solid #F5F5F5;
      
      &:last-child {
        border-bottom: none;
      }
      
      .item-label {
        width: 180rpx;
        font-size: 28rpx;
        color: #666666;
      }
      
      .item-content {
        flex: 1;
        font-size: 28rpx;
        color: #333333;
        display: flex;
        align-items: center;
        
        .copy-btn {
          width: 40rpx;
          height: 40rpx;
          margin-left: 20rpx;
          padding: 10rpx;
          image{
            width: 100%;
            height: 100%;
          }
        }
      }
    }
  }
  
  // 提示信息
  .notice-section {
    background-color: #FFFFFF;
    border-radius: 16rpx;
    padding: 30rpx;
    display: flex;
    align-items: flex-start;
    box-shadow: 0rpx 6rpx 12rpx 0rpx rgba(235, 235, 235, 0.30);
    
    .notice-icon {
      margin-right: 20rpx;
      margin-top: 4rpx;
    }
    
    .notice-content {
      flex: 1;
      font-size: 26rpx;
      color: #666666;
      line-height: 1.6;
    }
  }
}
</style>
