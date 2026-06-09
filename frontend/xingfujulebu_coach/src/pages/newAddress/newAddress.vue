<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-04-23 18:15:25
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-05-30 15:48:52
 * @FilePath: /xingfujulebu_app/src/pages/complete/newAddress/newAddress.vue
 * @Description: 新增地址页面
-->

<template>
  <view class="new-address-container">
    <!-- 表单区域 -->
    <view class="form-container">
      <!-- 服务地址 - 名字 -->
      <view class="form-item" @click="openRegionPicker">
        <view class="item-label">服务地址</view>
        <view class="item-content">
          <view class="region-selector">
            <text :class="addressForm.region ? 'region-text' : 'placeholder-text'">
              {{ addressForm.region || '省、市、区' }}
            </text>
            <u-icon name="arrow-right" size="24" color="#CCCCCC"></u-icon>
          </view>
        </view>
      </view>

      <!-- 楼号/门牌 - 手机号 -->
      <view class="form-item">
        <view class="item-label">楼号/门牌</view>
        <view class="item-content">
          <up-input class="item-input" v-model="addressForm.contactPhone" placeholder="小区楼栋/乡村名称" />
        </view>
      </view>

      <!-- 联系人 - 省市区街道 -->
      <view class="form-item">
        <view class="item-label">联系人</view>
        <view class="item-content picker-content">
          <up-input class="item-input" v-model="addressForm.name" placeholder="名字" />
        </view>
      </view>

      <!-- 联系电话 - 小区名称等 -->
      <view class="form-item">
        <view class="item-label">联系电话</view>
        <view class="item-content">
          <up-input class="item-input" v-model="addressForm.phone" type="number" maxlength="11" placeholder="手机号" />
        </view>
      </view>

      <!-- 设为默认收货地址 -->
      <view class="default-address">
        <text class="toggle-label">设为默认收货地址</text>
        <u-switch v-model="addressForm.isDefault" activeColor="#FF3141" size="20"></u-switch>
      </view>
    </view>

    <!-- 底部保存按钮 -->
    <view class="bottom-bar">
      <button class="save-btn" @click="saveAddress">保存</button>
    </view>

    <!-- 地区选择器 -->
    <up-picker :show="showRegionPicker" ref="areaPickerRef" title="选择地区" keyName="text" :columns="areaColumns"
      :defaultIndex="[0, 0, 0]" :immediateChange="true" @confirm="onRegionConfirm" @change="areaChangeHandler"
      @cancel="areaPickerCancel" @open="onPickerOpen"></up-picker>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue';
import { addAddress, updateAddress } from '@/api/index';
import { onLoad } from '@dcloudio/uni-app';
import Area from '@/utils/area.js'

// 是否为编辑模式
const isEdit = ref(false);
const editId = ref('');

// 地址表单
const addressForm = reactive({
  id: '',
  name: '',         // 名字（服务地址）
  phone: '',        // 手机号（楼号/门牌）
  region: '',       // 地区（联系人）
  province: '',
  city: '',
  district: '',
  contactPhone: '', // 联系电话
  isDefault: false
});

// 地区选择器
const showRegionPicker = ref(false);
const provinces = ref([]);
const cities = ref([]);
const districts = ref([]);

const areaColumns = ref([[], [], []]);

// 选中的地区索引
const regionIndexes = ref([0, 0, 0]);

const areaPickerRef = ref(null);

// 生命周期钩子
onMounted(() => {
  // 初始化省市区数据
  initAreaPicker();
});

onLoad((options) => {
  // 获取编辑地址数据
  const item = JSON.parse(options.item);
  if (item) {
    // 修改标题
    uni.setNavigationBarTitle({
      title: '编辑地址'
    });
    isEdit.value = true;
    editId.value = item.id;
    addressForm.name = item.contacts;
    addressForm.phone = item.phone;
    addressForm.region = item.address;
    addressForm.contactPhone = item.addressnumber;
    addressForm.isDefault = item.default === 1;
  }
});



// Picker打开时的事件处理
const onPickerOpen = () => {
  console.log('Picker opened');
  // 确保打开时重置所有列的索引
  nextTick(() => {
    if (areaPickerRef.value && areaPickerRef.value.setIndexs) {
      console.log('重置索引位置');
      areaPickerRef.value.setIndexs([0, 0, 0]);

      // 确保区域数据已加载
      if (areaColumns.value[1] && areaColumns.value[1].length > 0) {
        const firstCityValue = areaColumns.value[1][0].value;
        if (firstCityValue) {
          console.log('onPickerOpen: 加载区县数据', firstCityValue);
          loadDistricts(firstCityValue);
        }
      }
    }
  });
};

// 初始化地区选择器列
const initAreaPicker = () => {
  try {
    console.log('开始初始化省市区选择器');
    
    // 调试输出
    console.log('Area对象包含的键:', Object.keys(Area));
    console.log('省份数据数量:', Object.keys(Area.provinces || {}).length);
    console.log('城市数据数量:', Object.keys(Area.cities || {}).length);
    
    // 检查可能的区域数据源
    const possibleSources = ['districts', 'counties', 'areas', 'county'];
    for (const source of possibleSources) {
      if (Area[source]) {
        console.log(`区域数据源 ${source} 数量:`, Object.keys(Area[source] || {}).length);
      }
    }

    // 构建省市区三级联动数据
    const provinceList = [];
    const cityList = [];

    // 构建省份数据
    for (const [code, name] of Object.entries(Area.provinces)) {
      provinceList.push({
        text: name,
        value: code
      });
    }

    // 获取第一个省的城市列表
    if (provinceList.length > 0) {
      const firstProvinceCode = provinceList[0].value.substring(0, 2);

      // 添加对应省份的城市
      for (const [code, name] of Object.entries(Area.cities)) {
        if (code.substring(0, 2) === firstProvinceCode) {
          cityList.push({
            text: name,
            value: code
          });
        }
      }

      // 预加载第一个城市的区县数据
      let firstDistrictList = [];
      if (cityList.length > 0) {
        const firstCityCode = cityList[0].value;
        
        // 使用临时区县数据
        firstDistrictList = loadDistrictsTemp(firstCityCode);
      }

      // 设置columns数据
      areaColumns.value = [
        provinceList,
        cityList,
        firstDistrictList
      ];
    } else {
      // 无省份数据时，设置空数组
      areaColumns.value = [[], [], []];
    }

    console.log('省市区选择器初始化完成');
  } catch (error) {
    console.error('初始化省市区选择器失败:', error);
    // 出错时设置空数组
    areaColumns.value = [[], [], []];
  }
};

// 临时方法，用于初始化时加载区县数据
const loadDistrictsTemp = (cityValue) => {
  if (!cityValue) return [];

  const districtList = [];

  // 查找正确的区域数据来源
  let areaSource = null;
  const possibleSources = ['districts', 'counties', 'areas', 'county'];
  
  for (const source of possibleSources) {
    if (Area[source] && typeof Area[source] === 'object') {
      areaSource = Area[source];
      break;
    }
  }

  // 如果区域数据不存在，创建默认区
  if (!areaSource || Object.keys(areaSource).length === 0) {
    // 查找当前城市名称
    const cityName = Area.cities[cityValue];
    if (cityName) {
      districtList.push({
        text: cityName + '区',
        value: cityValue + '01'
      });
    }
  } else {
    // 获取对应城市的区县列表
    for (const [code, name] of Object.entries(areaSource)) {
      // 区县编码前4位通常匹配城市编码前4位
      if (code && cityValue &&
        code.substring(0, 4) === cityValue.substring(0, 4)) {
        districtList.push({
          text: name,
          value: code
        });
      }
    }
    
    // 如果没有找到区域，尝试使用城市区
    if (districtList.length === 0) {
      const cityName = Area.cities[cityValue];
      if (cityName) {
        districtList.push({
          text: cityName + '区',
          value: cityValue + '01'
        });
      }
    }
  }

  return districtList;
};

// 地区选择器确认
const onRegionConfirm = (e) => {
  console.log('地区选择确认:', e);

  try {
    // 获取选中的省市区值
    let province = '', city = '', district = '';
    let provinceText = '', cityText = '', districtText = '';

    // 尝试从不同格式中获取值
    if (e.value && Array.isArray(e.value)) {
      // 获取文本值
      provinceText = e.value[0]?.text || '';
      cityText = e.value[1]?.text || '';
      districtText = e.value[2]?.text || '';
      
      // 获取编码值
      province = e.value[0]?.value || '';
      city = e.value[1]?.value || '';
      district = e.value[2]?.value || '';
    }

    // 构建完整地址文本
    const regionText = [provinceText, cityText, districtText].filter(Boolean).join(' ');
    
    // 更新表单数据
    addressForm.province = provinceText;
    addressForm.city = cityText;
    addressForm.district = districtText;
    addressForm.region = regionText;

    console.log('已选择地区:', regionText);
  } catch (error) {
    console.error('处理地区数据出错:', error);
  }

  // 关闭选择器
  showRegionPicker.value = false;
};

// 地区选择器变化处理
const areaChangeHandler = (e) => {
  // 防御性检查 - 确保有有效的事件对象
  if (!e || typeof e !== 'object') {
    console.error('无效的change事件数据');
    return;
  }

  const { columnIndex } = e;

  // 第一列变化时更新第二列 (省份变化)
  if (columnIndex === 0) {
    // 获取当前选中的省份
    let provinceValue;

    // 根据e对象的不同结构尝试获取省份值
    if (e.value && Array.isArray(e.value) && e.value[0] && e.value[0].value) {
      provinceValue = e.value[0].value;
    } else if (e.values && Array.isArray(e.values) && e.values[0]) {
      provinceValue = e.values[0].value;
    } else if (e.value && typeof e.value === 'object' && e.value.value) {
      provinceValue = e.value.value;
    } else {
      console.error('无法获取省份的值', e);
      return;
    }

    // 安全检查
    if (!provinceValue || typeof provinceValue !== 'string') {
      console.error('无效的省份值:', provinceValue);
      return;
    }

    console.log('选中的省份值:', provinceValue);

    const newCities = [];

    // 获取对应省份的城市列表
    for (const [code, name] of Object.entries(Area.cities)) {
      // 安全使用substring
      if (code && provinceValue &&
        code.substring(0, 2) === provinceValue.substring(0, 2)) {
        newCities.push({
          text: name,
          value: code
        });
      }
    }

    console.log('更新城市列表:', newCities);

    // 更新城市列
    if (areaPickerRef.value && areaPickerRef.value.setColumnValues) {
      areaPickerRef.value.setColumnValues(1, newCities);

      // 如果有城市数据，自动加载第一个城市的区县
      if (newCities.length > 0) {
        loadDistricts(newCities[0].value);
      } else {
        // 清空区列
        areaPickerRef.value.setColumnValues(2, []);
      }
    } else {
      console.error('areaPickerRef不存在或不支持setColumnValues');
    }
  }
  // 第二列变化时更新第三列 (城市变化)
  else if (columnIndex === 1) {
    // 获取当前选中的城市
    let cityValue;

    // 类似上面的逻辑，尝试不同的方式获取城市值
    if (e.value && Array.isArray(e.value) && e.value[1] && e.value[1].value) {
      cityValue = e.value[1].value;
    } else if (e.values && Array.isArray(e.values) && e.values[0]) {
      // 在城市列变化时，e.values[0]是当前选中的城市
      cityValue = e.values[0].value;
    } else if (e.value && typeof e.value === 'object' && e.value.value) {
      cityValue = e.value.value;
    } else {
      console.error('无法获取城市的值', e);
      return;
    }

    // 安全检查
    if (!cityValue || typeof cityValue !== 'string') {
      console.error('无效的城市值:', cityValue);
      return;
    }

    console.log('选中的城市值:', cityValue);

    // 加载区县数据
    loadDistricts(cityValue);
  }
};

// 加载城市对应的区县数据
const loadDistricts = (cityValue) => {
  if (!cityValue) return;

  const districtList = [];

  // 查找正确的区域数据来源
  // 检查不同的可能属性名
  let areaSource = null;
  const possibleSources = ['districts', 'counties', 'areas', 'county'];
  
  for (const source of possibleSources) {
    if (Area[source] && typeof Area[source] === 'object') {
      areaSource = Area[source];
      console.log(`找到区域数据源: ${source}`, Object.keys(areaSource).length);
      break;
    }
  }

  // 如果区域数据不存在，创建默认区
  if (!areaSource || Object.keys(areaSource).length === 0) {
    console.warn('找不到有效的区域数据，使用城市名称作为区');
    // 查找当前城市名称
    const cityName = Area.cities[cityValue];
    if (cityName) {
      districtList.push({
        text: cityName + '区',
        value: cityValue + '01'
      });
    }
  } else {
    // 获取对应城市的区县列表
    for (const [code, name] of Object.entries(areaSource)) {
      // 区县编码前4位通常匹配城市编码前4位
      if (code && cityValue &&
        code.substring(0, 4) === cityValue.substring(0, 4)) {
        districtList.push({
          text: name,
          value: code
        });
      }
    }
    
    // 如果没有找到区域，尝试使用城市区
    if (districtList.length === 0) {
      const cityName = Area.cities[cityValue];
      if (cityName) {
        districtList.push({
          text: cityName + '区',
          value: cityValue + '01'
        });
      }
    }
  }

  console.log('更新区域列表:', districtList);

  // 更新区县列
  if (areaPickerRef.value && areaPickerRef.value.setColumnValues) {
    areaPickerRef.value.setColumnValues(2, districtList);
  } else {
    console.error('areaPickerRef不存在或不支持setColumnValues');
  }
};

// 打开地区选择器
const openRegionPicker = () => {
  showRegionPicker.value = true;
};

// 关闭地区选择器
const areaPickerCancel = () => {
  showRegionPicker.value = false;
};

// 保存地址
const saveAddress = async () => {
  // 表单验证
  if (!addressForm.name) {
    return uni.showToast({
      title: '请输入名字',
      icon: 'none'
    });
  }
  
  if (!addressForm.phone) {
    return uni.showToast({
      title: '请输入手机号',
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
  
  if (!addressForm.contactPhone) {
    return uni.showToast({
      title: '请输入联系电话',
      icon: 'none'
    });
  }

  // 准备提交数据
  const addressData = {
    contacts: addressForm.name,
    phone: addressForm.phone,
    address: addressForm.region,
    addressnumber: addressForm.contactPhone,
    default: addressForm.isDefault ? 1 : 0
  };
  
  // 根据是否为编辑模式，调用不同的API
  let res;
  if (isEdit.value && editId.value) {
    // 编辑现有地址
    addressData.id = editId.value;
    res = await updateAddress(addressData);
  } else {
    // 添加新地址
    res = await addAddress(addressData);
  }

  if(res.code === 0) {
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
  } else {
    uni.showToast({
      title: res.msg || '保存失败',
      icon: 'none'
    });
  }
};
</script>

<style lang="scss" scoped>
.new-address-container {
  min-height: 100vh;
  background-color: #FFFFFF;
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

.form-container {
  padding: 0 30rpx;
}

.form-item {
  display: flex;
  align-items: center;
  padding: 30rpx 0;
  
  &.address-item {
    .item-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
  
  .item-label {
    width: 180rpx;
    color: #333333;
    font-size: 28rpx;
    font-weight: 500;
  }

  .item-input {
    padding: 24rpx 30rpx;
    font-size: 30rpx;
    color: #333333;
    background: #f7f7f7;
    border-radius: 8rpx;
  }
  
  .item-content {
    flex: 1;
    
    &.picker-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
  
  .placeholder-text {
    font-size: 14px;
    color: #999999;
  }
}

.default-address {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx 0;
  
  .toggle-label {
    font-size: 28rpx;
    font-weight: 500;
    color: #333333;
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
  box-shadow: 0 -1px 5px rgba(0, 0, 0, 0.05);
  
  .save-btn {
    width: 100%;
    height: 45px;
    background-color: #FF3141;
    color: #FFFFFF;
    font-size: 16px;
    font-weight: 500;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.region-selector {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 30rpx;
  background: #f7f7f7;
  border-radius: 8rpx;
}

.region-text {
  font-size: 30rpx;
  color: #333333;
}

.placeholder-text {
  font-size: 30rpx;
  color: #999999;
}
</style>
