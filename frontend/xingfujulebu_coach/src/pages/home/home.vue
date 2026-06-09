<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-05-28 15:18:32
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-17 13:58:44
 * @FilePath: /xingfujulebu_coach/src/pages/home/home.vue
 * @Description: 首页
-->

<template>
  <view class="home-container">
    <!-- 顶部导航栏 -->
    <u-sticky offset-top="0" customNavHeight="0">
      <view class="header" :style="{ height: headerHeight + 'px', paddingTop: statusBarHeight + 'px' }">
        <view class="location" @click="provincesShow = true">
          <image src="@/static/images/icon_4.png" mode="widthFix" class="location-icon"></image>
          <text>{{ locationName || '定位中...' }}</text>
        </view>
        <view class="my-profile" @click="navigateToProfile">我的职责</view>
      </view>
    </u-sticky>
    <view class="activity-container">
      <!-- 定期活动 -->
      <view class="activity-section">
        <Title :title="'定期活动'"></Title>

        <!-- 加载状态 -->
        <view class="loading-container" v-if="loading">
          <u-loading-icon mode="circle" color="#FC2642"></u-loading-icon>
          <text class="loading-text">加载中...</text>
        </view>

        <!-- 空数据状态 -->
        <view class="empty-container" v-else-if="regularActivities.length === 0">
          <image class="empty-image" src="/static/images/empty.png" mode="aspectFit"></image>
          <text class="empty-text">暂无活动数据</text>
        </view>

        <!-- 正常数据显示 -->
        <view class="table-container" v-else>
          <!-- 左侧固定表头 -->
          <view class="table-labels">
            <view class="table-label">活动名称</view>
            <view class="table-label">目的</view>
            <view class="table-label">活动时间</view>
            <view class="table-label">会员价</view>
            <view class="table-label">非会员价</view>
            <view class="table-label">男女人数</view>
            <view class="table-label">地点</view>
          </view>

          <!-- 右侧可滚动数据 -->
          <scroll-view scroll-x class="table-content" show-scrollbar="true">
            <view class="table-columns">
              <view class="table-column" v-for="(item, index) in regularActivities" :key="index"
                @click="goActivityDetail(item)">
                <view class="table-cell multi-line">
                  <text class="ellipsis">{{ item.title }}</text>
                </view>
                <view class="table-cell multi-line">
                  <text class="ellipsis">
                    {{ item.purpose }}
                  </text>
                </view>
                <view class="table-cell multi-line">
                  <text class="ellipsis">
                    {{ item.start_time }} - {{ item.end_time }}
                  </text>
                </view>
                <view class="table-cell price">{{ item.vip_price > 0 ? '¥' + formatFenToYuan(item.vip_price) : '免费' }}</view>
                <view class="table-cell price">{{ item.price > 0 ? '¥' + formatFenToYuan(item.price) : '免费' }}</view>
                <view class="table-cell">
                  <text class="ellipsis">男：{{ item.man_num }}人 / 女：{{ item.woman_num }}人</text>
                </view>
                <view class="table-cell multi-line">
                  <text class="ellipsis">{{ getAreaNameByCode(item.city) }} - {{ item.address }}</text>
                </view>
              </view>
            </view>
          </scroll-view>
        </view>
      </view>
      <!-- 不定期活动 -->
      <view class="activity-section">
        <Title :title="'不定期活动'"></Title>

        <!-- 加载状态 -->
        <view class="loading-container" v-if="loading">
          <u-loading-icon mode="circle" color="#FC2642"></u-loading-icon>
          <text class="loading-text">加载中...</text>
        </view>

        <!-- 空数据状态 -->
        <view class="empty-container" v-else-if="irregularActivities.length === 0">
          <image class="empty-image" src="/static/images/empty.png" mode="aspectFit"></image>
          <text class="empty-text">暂无活动数据</text>
        </view>

        <!-- 正常数据显示 -->
        <view class="table-container" v-else>
          <!-- 左侧固定表头 -->
          <view class="table-labels">
            <view class="table-label">活动名称</view>
            <view class="table-label">目的</view>
            <view class="table-label">活动时间</view>
            <view class="table-label">会员价</view>
            <view class="table-label">非会员价</view>
            <view class="table-label">男女人数</view>
            <view class="table-label">地点</view>
          </view>

          <!-- 右侧可滚动数据 -->
          <scroll-view scroll-x class="table-content" show-scrollbar="true">
            <view class="table-columns">
              <view class="table-column" v-for="(item, index) in irregularActivities" :key="index"
                @click="goActivityDetail(item)">
                <view class="table-cell multi-line">
                  <text class="ellipsis">{{ item.title }}</text>
                </view>
                <view class="table-cell multi-line">
                  <text class="ellipsis">{{ item.purpose }}</text>
                </view>
                <view class="table-cell multi-line">
                  <text class="ellipsis">{{ item.start_time }} - {{ item.end_time }}</text>
                </view>
                <view class="table-cell price">{{ item.vip_price > 0 ? '¥' + formatFenToYuan(item.vip_price) : '免费' }}</view>
                <view class="table-cell price">{{ item.price > 0 ? '¥' + formatFenToYuan(item.price) : '免费' }}</view>
                <view class="table-cell">
                  <text class="ellipsis">男：{{ item.man_num }}人 / 女：{{ item.woman_num }}人</text>
                </view>
                <view class="table-cell multi-line">
                  <text class="ellipsis">
                    {{ getAreaNameByCode(item.city) }} - {{ item.address }}
                  </text>
                </view>
              </view>
            </view>
          </scroll-view>
        </view>
      </view>
      <!-- 第三部分不定期活动 -->
      <view class="activity-section">
        <Title :title="'非平台公益活动'"></Title>
        <!-- 平台免责声明 -->
        <view class="disclaimer">
          <text>本活动产生的纠纷与平台没有关系</text>
        </view>

        <!-- 加载状态 -->
        <view class="loading-container" v-if="loading">
          <u-loading-icon mode="circle" color="#FC2642"></u-loading-icon>
          <text class="loading-text">加载中...</text>
        </view>

        <!-- 空数据状态 -->
        <view class="empty-container" v-else-if="otherActivities.length === 0">
          <image class="empty-image" src="/static/images/empty.png" mode="aspectFit"></image>
          <text class="empty-text">暂无活动数据</text>
        </view>

        <!-- 正常数据显示 -->
        <view class="table-container" v-else>
          <!-- 左侧固定表头 -->
          <view class="table-labels">
            <view class="table-label">活动名称</view>
            <view class="table-label">目的</view>
            <view class="table-label">活动时间</view>
            <view class="table-label">会员价</view>
            <view class="table-label">非会员价</view>
            <view class="table-label">男女人数</view>
            <view class="table-label">地点</view>
          </view>

          <!-- 右侧可滚动数据 -->
          <scroll-view scroll-x class="table-content" show-scrollbar="true">
            <view class="table-columns">
              <view class="table-column" v-for="(item, index) in otherActivities" :key="index"
                @click="goActivityDetail(item)">
                <view class="table-cell multi-line">
                  <text class="ellipsis">{{ item.title }}</text>
                </view>
                <view class="table-cell multi-line">
                  <text class="ellipsis">{{ item.purpose }}</text>
                </view>
                <view class="table-cell multi-line">
                  <text class="ellipsis">{{ item.start_time }} - {{ item.end_time }}</text>
                </view>
                <view class="table-cell price">{{ item.vip_price > 0 ? '¥' + formatFenToYuan(item.vip_price) : '免费' }}</view>
                <view class="table-cell price">{{ item.price > 0 ? '¥' + formatFenToYuan(item.price) : '免费' }}</view>
                <view class="table-cell">
                  <text class="ellipsis">男：{{ item.man_num }}人 / 女：{{ item.woman_num }}人</text>
                </view>
                <view class="table-cell multi-line">
                  <text class="ellipsis">
                    {{ getAreaNameByCode(item.city) }} - {{ item.address }}
                  </text>
                </view>
              </view>
            </view>
          </scroll-view>
        </view>
      </view>
    </view>
    <!-- 省市区选择器 -->
    <u-picker :show="provincesShow" :columns="provinces" keyName="name" @cancel="provincesShow = false"
      @confirm="handleProvinceConfirm"></u-picker>
    <u-picker :show="citiesShow" :columns="citys" keyName="name" @cancel="handleCityCancel"
      @confirm="handleCityConfirm"></u-picker>
    <u-picker :show="districtsShow" :columns="districts" keyName="name" @cancel="handleDistrictCancel"
      @confirm="handleDistrictConfirm"></u-picker>
    
    <!-- 悬浮刷新按钮 -->
    <view class="fab-refresh" @click="handleFabRefresh">
      <u-icon name="reload" color="#fff" size="32"></u-icon>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from "@/store/modules/user";
import appConfig from '@/config/app.js'
import Title from '@/components/title/title.vue';
import { getActivityList, getCityWeather, getAddress } from '@/api/index';
import { getAreaCodeByName, getAreaNameByCode, formatFenToYuan } from '@/utils/index';
const userStore = useUserStore();
const headerHeight = ref(0); // 头部高度
const statusBarHeight = ref(0); // 状态栏高度
const provincesShow = ref(false);
const citiesShow = ref(false);
const districtsShow = ref(false);
const loading = ref(false);
const latitude = ref(0);
const longitude = ref(0);

const provinces = ref([]);
const citys = ref([]);
const districts = ref([]); 

// 定期活动
const regularActivities = ref([]);
// 不定期活动
const irregularActivities = ref([]);
// 非平台公益活动
const otherActivities = ref([]); 

const menuButtonInfo = ref(null);

const locationName = ref('');

const location_info = ref({
  cityCode: '',
  provinceCode: '',
})

onMounted(() => {
  getSystemInfo()
  getCity()
});

onShow(() => {
  const locationInfo = userStore.locationInfo;
  if(locationInfo) {
    if(typeof locationInfo === 'string') {
      const location = JSON.parse(locationInfo);
      locationName.value = location.city;
      console.log('locationInfo', locationInfo)
      location_info.value.cityCode = getAreaCodeByName(location.city, 2);
      location_info.value.provinceCode = getAreaCodeByName(location.province, 1);
    } else {
      locationName.value = locationInfo.city;
      location_info.value.cityCode = getAreaCodeByName(locationInfo.city, 2);
      location_info.value.provinceCode = getAreaCodeByName(locationInfo.province, 1);
    }
  } else {
    getLocation();
  }
});

watch(
  () => location_info.value,
  (newVal) => {
    if (newVal.cityCode !== '' || newVal.provinceCode !== '') {
      getActivityListData()
    }
  },
  { deep: true }
)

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
      const menuButtonInfo = uni.getMenuButtonBoundingClientRect();
      menuButtonInfo.value = menuButtonInfo;
      // #endif
    }
  });
  // #endif
}

// 获取活动列表
const getActivityListData = async () => {
  loading.value = true
  const res = await getActivityList({
    province: location_info.value.provinceCode,
    city: location_info.value.cityCode,
  })
  if(res.code === 0) {
    const { regular, unregular, welfare } = res.data.list
    regularActivities.value = regular ? regular : []
    irregularActivities.value = unregular ? unregular : []
    otherActivities.value = welfare ? welfare : []
    loading.value = false
  }
  loading.value = false
}

// 导航到我的职责
const navigateToProfile = () => {
  uni.navigateTo({
    url: '/pages/agreement/agreement?type=myJob'
  });
}

// 导航到活动详情
const goActivityDetail = (item) => {
  uni.navigateTo({
    url: `/pages/doingsDetailed/doingsDetailed?id=${item.id}`
  });
};

// 获取城市
const getCity = async (pid, level = 1) => {
  const res = await getCityWeather({
    pid: pid,
    level: level
  })
  if(res.code === 0) {
    const { province, area, city } = res.data
    if(level === 1) {
      provinces.value = [province]
    } else if(level === 2) {
      citys.value = [city]
    } else if(level === 3) {
      districts.value = [area]
    }
  }
}

// 确认省
const handleProvinceConfirm = (e) => {
  userStore.UPDATE_LOCATION_INFO({
    province: e.value[0].name,
    provinceCode: e.value[0].code,
  });
  getCity(e.value[0].id, 2)
  location_info.value.provinceCode = e.value[0].code
  provincesShow.value = false
  citiesShow.value = true
}

// 取消城市选择，返回省份选择
const handleCityCancel = () => {
  citiesShow.value = false
  provincesShow.value = true
}

// 确认城市
const handleCityConfirm = (e) => {
  userStore.UPDATE_LOCATION_INFO({
    city: e.value[0].name,
    cityCode: e.value[0].code,
  });
  getCity(e.value[0].id, 3)
  location_info.value.cityCode = e.value[0].code
  citiesShow.value = false
  // districtsShow.value = true
  // 更新显示的位置名称为选中的城市
  locationName.value = e.value[0].name
}

// 取消区域选择，返回城市选择
const handleDistrictCancel = () => {
  districtsShow.value = false
  citiesShow.value = true
}

// 确认区域
const handleDistrictConfirm = (e) => {
  districtsShow.value = false
  
  // 更新显示的位置名称为完整地址
  locationName.value = e.value[0].name
  
  // 获取选择地区后的活动数据
  getActivityListData()
}

// 获取位置
const getLocation = () => {
  // #ifdef MP-WEIXIN
  uni.authorize({
    scope: 'scope.userLocation',
    success: () => {
      getLocationInfo();
    },
    fail: () => {
      uni.showModal({
        title: '提示',
        content: '需要获取您的地理位置，请确认授权',
        success: (res) => {
          if (res.confirm) {
            uni.openSetting();
          }
        }
      });
    }
  });
  // #endif

  // #ifdef H5 || APP-PLUS
  getLocationInfo();
  // #endif
}

// 获取位置信息
const getLocationInfo = () => {
  uni.getLocation({
    type: 'gcj02',
    success: (res) => {
      latitude.value = res.latitude;
      longitude.value = res.longitude;
      getLocationName();
    },
    fail: (err) => {
      console.error('获取位置失败：', err);
      uni.showToast({
        title: '获取位置失败',
        icon: 'none'
      });
    }
  });
}

// 获取位置名称
const getLocationName = async () => {
  // 检查经纬度是否有效
  if (!latitude.value || !longitude.value) {
    console.error('无效的经纬度');
    locationName.value = '北京市'; // 设置默认值
    return;
  }
  
  try {
    const res = await getAddress({
      location: `${latitude.value},${longitude.value}`,
      key: appConfig.TENCENT_MAP_KEY,
      get_poi: 0
    });
    
    if (res.code === 0 && res.data && res.data.result) {
      const address = res.data.result.address_component;
      locationName.value = `${address.city}`;
      location_info.value.cityCode = getAreaCodeByName(address.city, 2);
      location_info.value.provinceCode = getAreaCodeByName(address.province, 1);
      userStore.UPDATE_LOCATION_INFO({
        province: address.province,
        city: address.city,
        district: address.district,
        latitude: latitude.value,
        longitude: longitude.value,
      });
    } else {
      console.error('获取地址失败：', res.message);
      locationName.value = '北京市'; // 设置默认值
    }
  } catch (error) {
    console.error('获取地址出错：', error);
    locationName.value = '北京市'; // 设置默认值
  }
}

// 悬浮按钮刷新事件
const handleFabRefresh = () => {
  getActivityListData();
  uni.showToast({
    title: '刷新成功',
    icon: 'success',
    duration: 1000
  });
};

</script>

<style lang="scss">
.home-container {
  min-height: 100vh;
  background-color: #f8f8f8;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #FC2642;
  padding: 0rpx 20rpx;

  .location,
  .weather {
    display: flex;
    align-items: center;
    font-size: 28rpx;
    color: #fff;

    .location-icon {
      width: 36rpx;
      height: 36rpx;
      margin-right: 4rpx;
    }
  }
}

.location-selector {
  display: flex;
}

.location-item {
  margin-right: 10px;
  font-size: 14px;
  display: flex;
  align-items: center;
}

.arrow-down {
  font-size: 12px;
  margin-left: 2px;
}

.my-profile {
  font-size: 14px;
  background-color: #fff;
  color: #ff3b51;
  padding: 5px 10px;
  border-radius: 4px;
}

.activity-container {
  padding: 0 30rpx;
}

.activity-section {
  margin-bottom: 40rpx;
}

// 加载状态
.loading-container {
  height: 300rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-color: #fff;
  border-radius: 12rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);

  .loading-text {
    margin-top: 20rpx;
    font-size: 28rpx;
    color: #999;
  }
}

// 空数据状态
.empty-container {
  height: 300rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background-color: #fff;
  border-radius: 12rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);

  .empty-image {
    width: 120rpx;
    height: 120rpx;
    margin-bottom: 20rpx;
  }

  .empty-text {
    font-size: 28rpx;
    color: #999;
  }
}

.table-container {
  display: flex;
  background-color: #fff;
  border-radius: 12rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.table-labels {
  width: 168rpx;
  flex-shrink: 0;
  background: #ffffff;
  border-radius: 12rpx 0rpx 0rpx 12rpx;
  box-shadow: 8rpx 0rpx 12rpx 0rpx rgba(208, 208, 208, 0.16);
  border-right: 1rpx solid #eeeeee;
  z-index: 99;
}

.table-label {
  min-height: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26rpx;
  color: #666;
  padding: 0 12rpx;
  border-bottom: 1rpx solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }
}

.table-content {
  flex: 1;
  width: 0;
  overflow-x: auto;
}

.table-columns {
  display: flex;
  min-width: 100%;
}

.table-column {
  width: 270rpx;
  flex-shrink: 0;
  border-right: 1rpx solid #d6d6d678;

  &:last-child {
    border-right: none;
  }

  &:active {
    background-color: #f9f9f9;
  }
}

.table-cell {
  min-height: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26rpx;
  color: #333;
  padding: 0 12rpx;
  text-align: center;
  border-bottom: 1rpx solid #d6d6d678;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  background: #fafafa;

  &.multi-line {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &:last-child {
    border-bottom: none;
  }

  .ellipsis {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    display: block;
    text-align: center;
  }
}

.price {
  color: #FC2642;
  font-weight: 500;
}

.disclaimer {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 16rpx;
  padding: 0 10rpx;
}

.fab-refresh {
  position: fixed;
  right: 30rpx;
  bottom: 270rpx;
  width: 80rpx;
  height: 80rpx;
  background: #FC2642;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 16rpx rgba(252, 38, 66, 0.2);
  z-index: 9999;
  cursor: pointer;
}

</style>
