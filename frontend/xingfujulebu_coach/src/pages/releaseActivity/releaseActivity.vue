<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-17 10:52:50
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-10 15:06:47
 * @FilePath: /xingfujulebu_app/src/pages/users/releaseActivity/releaseActivity.vue
 * @Description: 发布活动页面
-->

<template>
  <view class="release-activity">
    <!-- 表单内容 -->
    <scroll-view scroll-y>
      <view class="form-container">
        <view class="form">
          <!-- 活动标题 -->
          <view class="form-item">
            <text class="form-label">活动标题</text>
            <input class="form-input" type="text" v-model="formData.title" placeholder="请输入" />
          </view>
          <!-- 目的 -->
          <view class="form-item">
            <text class="form-label">活动简介</text>
            <input class="form-input" type="text" v-model="formData.profile" placeholder="请输入" />
          </view>
          <!-- 目的 -->
          <view class="form-item">
            <text class="form-label">活动目的</text>
            <input class="form-input" type="text" v-model="formData.purpose" placeholder="请输入" />
          </view>
          <!-- 活动地点 -->
          <view class="form-item">
            <view class="form-label">地区、地址信息</view>
            <view class="form-item-input">
              <view class="area-selects" @click="showAreaPicker = true">
                <view>{{ province || '请选择省' }} <u-icon name="arrow-down" size="16" color="#999" /></view>
                <view>{{ city || '请选择市' }} <u-icon name="arrow-down" size="16" color="#999" /></view>
                <view>{{ district || '请选择区' }} <u-icon name="arrow-down" size="16" color="#999" /></view>
              </view>
              <u-input v-model="formData.address" placeholder="请输入详细地址" />
            </view>
          </view>
          <!-- 活动形式 -->
          <view class="form-item">
            <text class="form-label">活动形式</text>
            <u-radio-group v-model="formData.meet_form" placement="row">
              <u-radio activeColor="red" label="线上" :name="1"></u-radio>
              <u-radio activeColor="red" label="线下" :name="2"></u-radio>
            </u-radio-group>
          </view>
          <!-- 活动时间 -->
          <view class="form-item">
            <text class="form-label">活动时间</text>
            <text class="form-input" @click="showStartTime = true">
              {{ formData.start_time ? dayjs(formData.start_time).format('YYYY-MM-DD HH:mm') : '请选择开始时间' }}
            </text>
            <text class="form-input mt-[20rpx]" @click="showEndTime = true">
              {{ formData.end_time ? dayjs(formData.end_time).format('YYYY-MM-DD HH:mm') : '请选择结束时间' }}
            </text>
          </view>
        </view>
        <Title title="活动参与人数"></Title>
        <view class="form">
          <!-- 活动参与人数 -->
          <!-- 男性数量 -->
          <view class="form-item">
            <text class="form-label">男</text>
            <input class="form-input" type="number" v-model="formData.man_num" placeholder="请输入" />
          </view>
          <!-- 女性数量 -->
          <view class="form-item">
            <text class="form-label">女</text>
            <input class="form-input" type="number" v-model="formData.woman_num" placeholder="请输入" />
          </view>
          <!-- 会员价 -->
          <view class="form-item">
            <text class="form-label">非会员价</text>
            <input class="form-input" type="number" v-model="formData.price" placeholder="请输入" />
          </view>
          <!-- 会员价 -->
          <view class="form-item">
            <text class="form-label">会员价</text>
            <input class="form-input" type="number" v-model="formData.vip_price" placeholder="请输入" />
          </view>
        </view>
        <view class="form">
          <!-- 非会员价活动头图 -->
          <view class="form-item">
            <text class="form-label">图片（最多上传4张）</text>
            <view class="upload-container">
              <up-upload :fileList="fileList" @delete="deletePic" @afterRead="afterRead" :previewFullImage="true"
                :maxCount="4" multiple>
                <view class="upload-button">
                  <up-icon name="plus" color="#999999" size="36rpx"></up-icon>
                  <text>点击上传</text>
                </view>
              </up-upload>
            </view>
          </view>
          <!-- 活动详情内容 -->
          <view class="form-item">
            <text class="form-label">活动详情内容</text>
            <u-textarea class="form-textarea" autoHeight v-model="formData.content" placeholder="请输入"
              :maxlength="1000" />
          </view>
        </view>
        <!-- 底部留白，防止内容被提交按钮遮挡 -->
        <view style="height: 180rpx;"></view>
      </view>
    </scroll-view>

    <view class="submit-container">
      <text class="submit-button" @click="submitForm">提交</text>
    </view>

    <u-datetime-picker :show="showStartTime" v-model="formData.start_time" mode="datetime" :minDate="todayStart"
      @cancel="showStartTime = false" @confirm="onStartTimeConfirm" />
    <u-datetime-picker :show="showEndTime" v-model="formData.end_time" mode="datetime" :minDate="todayStart"
      @cancel="showEndTime = false" @confirm="onEndTimeConfirm" />
    <!-- 地区选择器 -->
    <u-picker :show="showAreaPicker" :columns="areaColumns" keyName="text" @confirm="onAreaConfirm"
      @change="onAreaChange" @cancel="showAreaPicker = false" />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import appConfig from '@/config/app'
import { useUserStore } from '@/store/modules/user';
import { addActivity } from '@/api/public';
import dayjs from 'dayjs';
import Area from '@/utils/area.js'

const userStore = useUserStore()

const showAreaPicker = ref(false)
const areaColumns = ref([[], [], []])

// 表单数据
const formData = ref({
  title: '',         // 活动标题
  purpose: '',       // 目的
  profile: '',       // 简介
  province:'',
  city:'',
  district:'',
  address: '',      // 活动地点
  start_time: Date.now(),    // 活动时间
  end_time: null,     // 活动时间，初始为空
  man_num: '',     // 男性数量
  woman_num: '',   // 女性数量
  price: '',   // 非会员价
  vip_price: '',   // 会员价
  cover: [],    // 封面图片
  content: '',   // 活动详情内容
  meet_form: 1, // 活动形式 1线上，2线下
  type: 2, // 活动类型
  pay_type: 1, // 支付方式 1普通2议价3竞座位4免费
});

const fileList = ref([]); // 上传图片列表
const showStartTime = ref(false)
const showEndTime = ref(false)

const province = ref('')
const city = ref('')
const district = ref('')

const now = Date.now();
const todayStart = dayjs().startOf('day').valueOf();

const deletePic = (index) => {
  fileList.value.splice(index, 1);
};

// 初始化省市区数据
const initAreaColumns = () => {
  // 省
  const provinces = Object.entries(Area.provinces).map(([code, name]) => ({ text: name, value: code }))
  // 市
  const firstProvinceCode = provinces[0]?.value?.substring(0, 2) || ''
  const cities = Object.entries(Area.cities)
    .filter(([code]) => code.startsWith(firstProvinceCode))
    .map(([code, name]) => ({ text: name, value: code }))
  // 区
  const firstCityCode = cities[0]?.value?.substring(0, 4) || ''
  const districts = Object.entries(Area.counties || Area.areas || {})
    .filter(([code]) => code.startsWith(firstCityCode))
    .map(([code, name]) => ({ text: name, value: code }))
  areaColumns.value = [provinces, cities, districts]
}

initAreaColumns()

const onAreaConfirm = (e) => {
  console.log(e)
  province.value = e.value[0]?.text || ''
  formData.value.province = e.value[0]?.value || ''
  city.value = e.value[1]?.text || ''
  formData.value.city = e.value[1]?.value || ''
  district.value = e.value[2]?.text || ''
  formData.value.area = e.value[2]?.value || ''
  showAreaPicker.value = false
}

const onAreaChange = (e) => {
  // 省变更时，更新市和区
  if (e.columnIndex === 0) {
    const provinceCode = e.value[0]?.value?.substring(0, 2)
    const cities = Object.entries(Area.cities)
      .filter(([code]) => code.startsWith(provinceCode))
      .map(([code, name]) => ({ text: name, value: code }))
    const firstCityCode = cities[0]?.value?.substring(0, 4) || ''
    const districts = Object.entries(Area.counties || Area.areas || {})
      .filter(([code]) => code.startsWith(firstCityCode))
      .map(([code, name]) => ({ text: name, value: code }))
    areaColumns.value[1] = cities
    areaColumns.value[2] = districts
  }
  // 市变更时，更新区
  if (e.columnIndex === 1) {
    const cityCode = e.value[1]?.value?.substring(0, 4)
    const districts = Object.entries(Area.counties || Area.areas || {})
      .filter(([code]) => code.startsWith(cityCode))
      .map(([code, name]) => ({ text: name, value: code }))
    areaColumns.value[2] = districts
  }
}

// 上传图片
const afterRead = async (event) => {
  let lists = [].concat(event.file)
  let fileListLen = fileList.value.length
  lists.map((item) => {
    fileList.value.push({
      ...item,
      status: 'uploading',
      message: '上传中'
    })
  })
  for (let i = 0; i < lists.length; i++) {
    const result = await uploadFile(lists[i].url)
    let item = fileList.value[fileListLen]
    fileList.value.splice(fileListLen, 1, Object.assign(item, {
      status: 'success',
      message: '',
      url: result
    }))
    fileListLen++
  }
};

// 上传文件
const uploadFile = async (filePath) => {
  if (!filePath) return '';
  // 如果是网络图片且不是临时文件，直接返回
  if (filePath.startsWith('http') && !filePath.includes('tmp')) {
    return filePath;
  }
  try {
    const res = await uni.uploadFile({
      url: appConfig.HTTP_REQUEST_URL + '/api/uploader',
      filePath,
      name: 'image',
      header: {
        'Authorization': 'Bearer ' + userStore.token
      }
    })
    const data = JSON.parse(res.data);
    if (data.code == 0) {
      return data.data.path;
    }
    throw new Error(data.msg || '上传失败');
  } catch (error) {
    throw error;
  }
}

// 结束时间选择校验
const onEndTimeConfirm = (e) => {
  const val = e.value;
  if (!val || (formData.value.start_time && val < formData.value.start_time)) {
    uni.showToast({ title: '结束时间不能小于开始时间', icon: 'none' });
    return; // 不关闭时间选择器，让用户重新选择
  }
  formData.value.end_time = val;
  showEndTime.value = false;
};

// 开始时间选择
const onStartTimeConfirm = (e) => {
  const newStartTime = e.value || e;
  formData.value.start_time = newStartTime;
  
  // 如果结束时间早于新的开始时间，设置结束时间为开始时间后1小时
  if (!formData.value.end_time || formData.value.end_time < newStartTime) {
    formData.value.end_time = dayjs(newStartTime).add(1, 'hour').valueOf();
  }
  
  showStartTime.value = false;
};

// 提交表单
const submitForm = async () => {
  // 表单验证
  if (!formData.value.title) {
    return uni.showToast({
      title: '请输入活动标题',
      icon: 'none'
    });
  }
  // 结束时间不能小于开始时间
  if (formData.value.start_time && formData.value.end_time && formData.value.end_time < formData.value.start_time) {
    return uni.showToast({
      title: '结束时间不能小于开始时间',
      icon: 'none'
    });
  }

  // 深拷贝
  const formDataCopy = JSON.parse(JSON.stringify(formData.value))

  formDataCopy.cover = fileList.value.map(item => item.url);

  // 13位转10位
  formDataCopy.start_time = Math.floor(formDataCopy.start_time / 1000);
  formDataCopy.end_time = Math.floor(formDataCopy.end_time / 1000);

  uni.showLoading({
    title: '提交中...'
  });
  console.log(formDataCopy)
  const res = await addActivity(formDataCopy)
  uni.hideLoading()
  if (res.code === 0) {
    uni.showToast({
      title: '提交成功',
      icon: 'success',
      success: () => {
        setTimeout(() => {
          uni.navigateBack();
        }, 1500);
      }
    });
  }
};
</script>

<style lang="scss" scoped>
.release-activity {
  min-height: 100vh;
  background: #fafafa;
  
  // 表单容器
  .form-container {
    padding: 24rpx;
    overflow: hidden;
    .form {
      padding: 24rpx;
      background: #ffffff;
      border: 2rpx solid #ffffff;
      border-radius: 16rpx;
      box-shadow: 0px 6rpx 30rpx 0px rgba(235, 235, 235, 0.65);
      margin-bottom: 24rpx;
    }
    
    // 表单项
    .form-item {
      padding: 30rpx 0;
      
      .form-label {
        font-size: 30rpx;
        color: #333333;
        font-weight: 500;
        margin-bottom: 20rpx;
        display: block;
      }
      
      .form-input {
        display: flex;
        align-items: center;
        height: 80rpx;
        background-color: #F5F5F5;
        border-radius: 8rpx;
        padding: 0 20rpx;
        font-size: 28rpx;
        color: #333333;
      }
      
      .form-textarea {
        background-color: #F5F5F5;
        border-radius: 8rpx;
        padding: 20rpx;
        font-size: 28rpx;
        color: #333333;
      }
      
      .upload-container {
        display: flex;
        margin-top: 20rpx;
        
        .upload-button {
          width: 152rpx;
          height: 152rpx;
          background-color: #F5F5F5;
          border-radius: 8rpx;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          
          text {
            font-size: 24rpx;
            color: #999999;
            margin-top: 10rpx;
          }
        }
      }
      .form-item-input {
        width: 100%;
      }
      .area-selects {
        display: flex;
        gap: 24rpx;
        margin-bottom: 12rpx;
        color: #333;
        font-size: 28rpx;
        align-items: center;
        margin-bottom: 24rpx;

        & view {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex: 1;
          background: #f7f7f7;
          border-radius: 8rpx;
          padding: 20rpx 24rpx;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }
  
  .submit-container {
    background: #ffffff;
    box-shadow: 0px -6rpx 12rpx 0px rgba(238, 239, 241, 0.50);
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 24rpx 24rpx 72rpx;
    z-index: 1000;
    // 提交按钮
    .submit-button {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 90rpx;
      line-height: 90rpx;
      background-color: #FF3B4E;
      color: #FFFFFF;
      border-radius: 8rpx;
      font-size: 30rpx;
      font-weight: 500;
      text-align: center;
    }
  }
}
</style>
