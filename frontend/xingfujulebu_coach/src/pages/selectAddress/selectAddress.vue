<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-23 15:57:59
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-06-10 16:43:39
 * @FilePath: /xingfujulebu_app/src/pages/complete/selectAddress/selectAddress.vue
 * @Description: 地址选择页面
-->

<template>
  <view class="select-address-container">
    <!-- 标题 -->
    <view class="page-title">选择收货地址</view>

    <!-- 地址列表 -->
    <scroll-view scroll-y @scrolltolower="loadMore">
      <view class="address-list">
        <view
          class="address-item"
          :class="{ selected: selectedIndex === index }"
          v-for="(address, index) in addressList"
          :key="index"
          @click="selectAddress(index)"
        >
          <view class="address-content">
            <view class="address-info">
              <view class="location-icon">
                <u-icon name="map-fill" color="#FF3141" size="24"></u-icon>
              </view>
              <view class="info-content">
                <view class="user-info">
                  <text class="user-name">{{ address.contacts }}</text>
                  <text class="user-phone">{{ address.phone }}</text>
                </view>
                <view class="address-detail">{{ address.address }} {{ address.addressnumber }}</view>
              </view>
            </view>
            <view class="edit-btn" @click="editAddress(address,index)">
              <u-icon name="edit-pen" color="#999999" size="20"></u-icon>
            </view>
          </view>

          <view class="address-actions">
            <view class="default-radio" @click="handleRadioChange(address.id, index)">
              <image class="radio-icon" :src="address.default === 1 ? '/static/images/circle-fill.png' : '/static/images/circle.png'"></image>
              <text>{{ address.default === 1 ? '默认地址' : '设为默认' }}</text>
            </view>
            <view class="delete" @click="handleDeleteAddress(address.id,index)">删除</view>
          </view>
        </view>

        <!-- 加载更多 -->
        <view class="loading-more" v-if="loading">
          <u-loading-icon></u-loading-icon>
          <text class="loading-text">加载中...</text>
        </view>
        <!-- 没有更多数据提示 -->
        <view class="no-more" v-if="!loading && !hasMore && addressList.length > 0">
          <text class="no-more-text">— 已经到底啦 —</text>
        </view>
      </view>

      <!-- 空状态 -->
      <view class="empty-state" v-if="!loading && addressList.length === 0">
        <u-icon name="map" size="48" color="#cccccc"></u-icon>
        <text class="empty-text">暂无地址，请添加收货地址</text>
        <view class="empty-btn" @click="addNewAddress">
          <u-icon name="plus" size="20" color="#FF3141"></u-icon>
          <text>添加地址</text>
        </view>
      </view>
    </scroll-view>

    <!-- 底部按钮 -->
    <view class="bottom-bar">
      <view class="add-btn" @click="addNewAddress">添加</view>
      <view class="confirm-btn" @click="confirmSelection">确定</view>
    </view>
  </view>
</template>

<script setup>
import { ref, watch } from 'vue';
import { getAddressList, deleteAddress , updateAddress, changeDefaultAddress } from '@/api/index';

import { onLoad, onShow } from '@dcloudio/uni-app';

// 地址列表
const addressList = ref([]);
const total = ref(0);
// 选中的地址索引
const selectedIndex = ref(0);

// 单选框值
const radioValue = ref(0);

// 分页加载控制
const page = ref(1);
const pageSize = ref(10);
const loading = ref(false);
const hasMore = ref(true);

// 生命周期钩子
onLoad(() => {
  console.log('地址选择页面加载');
});

// 每次页面显示时刷新列表
onShow(() => {
  // 重置分页参数
  page.value = 1;
  addressList.value = [];
  hasMore.value = true;
  
  // 获取地址列表
  getAddressListData();
});

// 获取地址列表
const getAddressListData = async (isRefresh = false) => {
  if (loading.value) return;
  
  loading.value = true;
  try {
    const res = await getAddressList({
      page: page.value,
      pageSize: pageSize.value
    });
    
    if(res.code === 0) {
      if (isRefresh || page.value === 1) {
        addressList.value = res.data.list;
      } else {
        addressList.value = [...addressList.value, ...res.data.list];
      }
      
      total.value = res.data.total;
      hasMore.value = addressList.value.length < total.value;
      
      // 查找默认地址作为选中地址
      const defaultIndex = addressList.value.findIndex(item => item.default === 1);
      if (defaultIndex !== -1) {
        selectedIndex.value = defaultIndex;
      } else if (addressList.value.length > 0 && page.value === 1) {
        // 如果没有默认地址，且是第一页，则选中第一个
        selectedIndex.value = 0;
      }
      
      console.log(`地址列表已加载: ${addressList.value.length}/${total.value}, 页码: ${page.value}, 是否有更多: ${hasMore.value}`);
    } else {
      uni.showToast({
        title: res.msg || '获取地址列表失败',
        icon: 'none'
      });
    }
  } catch (error) {
    console.error('获取地址列表失败:', error);
    uni.showToast({
      title: '获取地址列表失败，请稍后重试',
      icon: 'none'
    });
  } finally {
    loading.value = false;
  }
};

// 加载更多
const loadMore = () => {
  console.log('触发加载更多');
  if (loading.value || !hasMore.value) {
    console.log('加载被阻止：', loading.value ? '正在加载中' : '已加载全部');
    return;
  }
  
  page.value += 1;
  getAddressListData();
};

// 选择地址
const selectAddress = (index) => {
  selectedIndex.value = index;
};

// 编辑地址
const editAddress = (item) => {
  uni.navigateTo({url: '/pages/newAddress/newAddress?item=' + JSON.stringify(item)});
};

// 设为默认地址
const setDefaultAddress = async (ID, index) => {
  // 显示加载
  uni.showLoading({
    title: '设置中...'
  });
  
  try {
    const res = await changeDefaultAddress(ID);
    uni.hideLoading();
    
    if(res.code === 0) {
      // 立即更新本地状态，提升用户体验
      addressList.value.forEach((item) => {
        item.default = 0; // 先重置所有地址的默认状态
      });
      
      // 设置当前地址为默认
      if (index >= 0 && index < addressList.value.length) {
        addressList.value[index].default = 1;
      }
      
      uni.showToast({
        title: '已设为默认地址',
        icon: 'success'
      });
      
      // 再刷新列表确保和服务器同步
      setTimeout(() => {
        getAddressListData(true);
      }, 500);
    } else {
      uni.showToast({
        title: res.msg || '设置失败',
        icon: 'none'
      });
    }
  } catch (error) {
    uni.hideLoading();
    console.error('设置默认地址失败:', error);
    uni.showToast({
      title: '设置失败，请稍后重试',
      icon: 'none'
    });
  }
};

// 处理单选框值变化
const handleRadioChange = (addressId, index) => {
  console.log('设置默认地址:', addressId, '索引:', index);
  setDefaultAddress(addressId, index);
};

// 删除地址
const handleDeleteAddress = (Id,index) => {
  uni.showModal({
    title: '删除地址',
    content: '确定要删除该地址吗？',
    success: async (res) => {
      if (res.confirm) {
        // 调用删除地址API
        uni.showLoading({
          title: '删除中...'
        });
        
        try {
          const result = await deleteAddress(Id);
          uni.hideLoading();
          
          if (result.code === 0) {
            // 更新本地列表
            addressList.value.splice(index, 1);
            if (selectedIndex.value === index) {
              selectedIndex.value = 0;
              if (addressList.value.length > 0) {
                addressList.value[0].default = true;
              }
            } else if (selectedIndex.value > index) {
              selectedIndex.value--;
            }
            
            // 显示删除成功提示
            uni.showToast({
              title: '删除成功',
              icon: 'success'
            });
          } else {
            uni.showToast({
              title: result.msg || '删除失败',
              icon: 'none'
            });
          }
        } catch (error) {
          uni.hideLoading();
          uni.showToast({
            title: '删除失败，请稍后重试',
            icon: 'none'
          });
          console.error('删除地址失败:', error);
        }
      }
    }
  });
};

// 添加新地址
const addNewAddress = () => {
  uni.navigateTo({
    url: '/pages/newAddress/newAddress',
    events: {
      // 监听新增地址事件
      newAddress: (address) => {
        // 如果新地址是默认地址，则取消其他默认地址
        if (address.selected) {
          addressList.value.forEach(item => {
            item.selected = false;
          });
        }
        
        // 添加新地址
        addressList.value.push(address);
        
        // 如果是默认地址，更新选中索引
        if (address.selected) {
          selectedIndex.value = addressList.value.length - 1;
          radioValue.value = selectedIndex.value;
        }
      }
    }
  });
};

// 确认选择
const confirmSelection = () => {
  if (addressList.value.length === 0) {
    uni.showToast({
      title: '请先添加地址',
      icon: 'none'
    });
    return;
  }

  // 取选中的地址
  const selectedAddress = addressList.value[selectedIndex.value];

  // 事件通道传递
  try {
    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1];
    const eventChannel = currentPage.getOpenerEventChannel
      ? currentPage.getOpenerEventChannel()
      : uni.navigateTo({}).eventChannel;
    eventChannel.emit('selectedAddress', selectedAddress);
  } catch (error) {
    uni.setStorageSync('selectedAddress', JSON.stringify(selectedAddress));
  }

  uni.navigateBack();
};
</script>

<style lang="scss" scoped>
.select-address-container {
  min-height: 100vh;
  background-color: #F8F8F8;
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

.page-title {
  color: #333333;
  font-size: 30rpx;
  padding: 24rpx;
}

.address-list {
  padding: 0 30rpx;
  height: calc(100vh - 180rpx);
  .address-item {
      background-color: #FFFFFF;
      border-radius: 16rpx;
      margin-bottom: 20rpx;
      overflow: hidden;
      box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
  
      .address-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 30rpx;
        .edit-btn {
          width: 40rpx;
          height: 40rpx;
        }
      }
  
      .radio-container {
        display: flex;
        align-items: center;
        margin-bottom: 20rpx;
  
        .radio-text {
          font-size: 28rpx;
          color: #666666;
          margin-left: 10rpx;
        }
      }
  
      .address-info {
        display: flex;
  
        .location-icon {
          margin-right: 20rpx;
          margin-top: 10rpx;
        }
  
        .info-content {
          flex: 1;
  
          .user-info {
            margin-bottom: 10rpx;
  
            .user-name {
              font-size: 32rpx;
              font-weight: 500;
              color: #333333;
              margin-right: 20rpx;
            }
  
            .user-phone {
              font-size: 28rpx;
              color: #666666;
            }
          }
  
          .address-detail {
            font-size: 28rpx;
            color: #333333;
            line-height: 40rpx;
          }
        }
      }
  
      .address-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 24rpx;
        border-top: 1rpx solid #F0F0F0;
  
        .default-radio {
          display: flex;
          align-items: center;
          .radio-icon {
            width: 32rpx;
            height: 32rpx;
            margin-right: 16rpx;
          }
          
          text {
            font-size: 28rpx;
            color: #333333;
            margin-left: 10rpx;
          }
        }
  
        .delete {
          color: #888888;
          font-size: 28rpx;
        }
      }
    }
}

.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  gap: 22rpx;
  padding: 24rpx 30rpx calc(24rpx + env(safe-area-inset-bottom));
  background-color: #FFFFFF;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
  
  .add-btn, .confirm-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24rpx;
    font-size: 30rpx;
    font-weight: 500;
    border-radius: 8rpx;
  }
  
  .add-btn {
    color: #333333;
    background-color: #f6f7f8;
  }
  
  .confirm-btn {
    color: #FFFFFF;
    background-color: #FF3141;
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

// 没有更多数据提示
.no-more {
  text-align: center;
  padding: 30rpx 0;
  font-size: 24rpx;
  color: #999999;
}

// 空状态
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60rpx 0;
  
  .empty-text {
    font-size: 28rpx;
    color: #999999;
    margin-top: 20rpx;
    margin-bottom: 30rpx;
  }
  
  .empty-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 15rpx 40rpx;
    background-color: #ffebee;
    border-radius: 100rpx;
    
    text {
      font-size: 26rpx;
      color: #FF3141;
      margin-left: 8rpx;
    }
  }
}

.address-item.selected {
  border: 2rpx solid #FF3141;
  box-shadow: 0 0 8rpx #ff314133;
}
</style>

