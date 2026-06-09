<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-06-26 09:18:37
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-28 18:16:41
 * @FilePath: /xingfujulebu_coach/src/pages/serviceTime/serviceTime.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <view class="service-time-container">
    <!-- 年月选择和月/年切换 -->
    <view class="date-switch-row">
      <view class="date-picker" @click="openYearPicker">
        <text class="label">{{ year }}年</text>
        <u-icon name="arrow-down-fill" size="10"></u-icon>
      </view>
      <view class="date-picker" @click="openMonthPicker">
        <text class="label">{{ month }}月</text>
        <u-icon name="arrow-down-fill" size="10"></u-icon>
      </view>
    </view>
    <u-picker :show="showYearPicker" :columns="yearColumns" @confirm="onYearConfirm" @cancel="onYearCancel" />
    <u-picker :show="showMonthPicker" :columns="monthColumns" @confirm="onMonthConfirm" @cancel="onMonthCancel" />

    <!-- 日历 -->
    <view class="calendar-box">
      <view class="calendar-header">
        <u-icon name="arrow-left" @click="prevMonth" />
        <text>{{ year }}年{{ month }}月</text>
        <u-icon name="arrow-right" @click="nextMonth" />
      </view>
      <view class="calendar-week">
        <text v-for="w in ['周日', '周一', '周二', '周三', '周四', '周五','周六']" :key="w">{{ w }}</text>
      </view>
      <view class="calendar-days">
        <view v-for="(day, idx) in calendarDays" :key="idx" :class="[
            'calendar-day',
            { 
              active: day.date === selectedDate, 
              checked: day.checked, 
              disabled: day.disabled,
              'other-month': !day.isCurrent
            }
          ]" @click="onSelectDay(day)">
          <text>{{ day.day || '' }}</text>
          <image v-if="day.checked" class="icon_mark" src="/static/images/icon_6.png"></image>
        </view>
      </view>
    </view>

    <!-- 服务时间和人数 -->
    <view class="service-section">
      <!-- 表头容器 -->
      <view class="service-header-row">
        <view class="service-label">服务时间</view>
        <view class="service-label">服务人数</view>
      </view>
      <!-- 数据容器 -->
      <view class="service-row-list">
        <view class="service-row" v-for="(item, idx) in timeSlots" :key="idx">
          <view class="service-time-left">
            <view class="slot-label">{{ item.label }}</view>
            <view class="time-picker" @click="showTimePicker(idx, 'start')">{{ item.start || '开始时间' }}</view>
            <text>至</text>
            <view class="time-picker" @click="showTimePicker(idx, 'end')">{{ item.end || '结束时间' }}</view>
          </view>
          <input class="people-input" type="number" v-model="item.people" placeholder="请输入" />
        </view>
      </view>
    </view>

    <!-- 底部按钮 -->
    <view class="btn-row">
      <view class="reset-btn" @click="onReset">重置</view>
      <view class="save-btn" type="primary" @click="onSave">保存</view>
    </view>

    <up-datetime-picker :show="showTimePickerStart" v-model="selectedDateStart" mode="time" @confirm="onSelectDayStart"
      @cancel="showTimePickerStart = false"></up-datetime-picker>
    <up-datetime-picker :show="showTimePickerEnd" v-model="selectedDateEnd" mode="time" @confirm="onSelectDayEnd"
      @cancel="showTimePickerEnd = false"></up-datetime-picker>
  </view>
</template>

<script setup>
import { getServiceTimeList, resetServiceTime, setServiceTime } from '@/api/public'
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import dayjs from 'dayjs';

const today = dayjs().format('YYYY-MM-DD')
const currentYear = dayjs().year()
const currentMonth = dayjs().month() + 1
const showTimePickerStart = ref(false)
const showTimePickerEnd = ref(false)
const year = ref(currentYear)
const month = ref(currentMonth)
const showYearPicker = ref(false)
const showMonthPicker = ref(false)
const selectedDateStart = ref('')
const selectedIndexStart = ref(0)
const selectedDateEnd = ref('')
const selectedIndexEnd = ref(0)
const selectedDate = ref('')
const serviceMap = ref({}) // { '2021-08-03': [...] }
const timeSlots = ref([
  { label: '上午', start: '', end: '', people: '' },
  { label: '下午', start: '', end: '', people: '' },
  { label: '晚上', start: '', end: '', people: '' }
])

// 年份picker数据
const yearColumns = ref([
  Array.from({length: 11}, (_, i) => `${currentYear + i}年`)
])

// 月份picker数据
const monthColumns = computed(() => {
  let start = year.value === currentYear ? currentMonth : 1
  return [Array.from({length: 12 - start + 1}, (_, i) => `${start + i}月`)]
})

onLoad(() => {
  getServiceTimeListData()
})

// 获取服务时间列表
const getServiceTimeListData = async () => {
  const res = await getServiceTimeList({ years: year.value, months: month.value })
  console.log(res)
  if(res.code === 0 && res.data && res.data.res) {
    // 将接口数据转换为页面需要的格式
    const serviceData = {}
    res.data.res.forEach(item => {
      // 构建日期字符串，格式：YYYY-MM-DD
      const dateStr = `${year.value}-${String(item.months).padStart(2, '0')}-${String(item.days).padStart(2, '0')}`
      
      // 转换为页面需要的时间段格式
      serviceData[dateStr] = [
        { 
          label: '上午', 
          start: item.morning_start || '', 
          end: item.morning_end || '', 
          people: item.morning_num || '' 
        },
        { 
          label: '下午', 
          start: item.afternoon_start || '', 
          end: item.afternoon_end || '', 
          people: item.afternoon_num || '' 
        },
        { 
          label: '晚上', 
          start: item.evening_start || '', 
          end: item.evening_end || '', 
          people: item.evening_num || '' 
        }
      ]
    })
    
    // 更新 serviceMap
    serviceMap.value = serviceData
    
    // 如果当前选中的日期有数据，更新显示
    if (selectedDate.value && serviceData[selectedDate.value]) {
      timeSlots.value = JSON.parse(JSON.stringify(serviceData[selectedDate.value]))
    }
  }
}

// 生成当前月的日历数据
const calendarDays = computed(() => {
  const days = []
  const firstDay = dayjs(`${year.value}-${month.value}-01`)
  const startWeek = firstDay.day()
  const daysInMonth = firstDay.daysInMonth()

  // 上月信息
  const prevMonth = month.value === 1 ? 12 : month.value - 1
  const prevYear = month.value === 1 ? year.value - 1 : year.value
  const prevMonthDays = dayjs(`${prevYear}-${prevMonth < 10 ? '0' : ''}${prevMonth}-01`).daysInMonth()

  // 上月补位
  for (let i = 0; i < startWeek; i++) {
    const d = prevMonthDays - startWeek + i + 1
    const dateStr = `${prevYear}-${prevMonth < 10 ? '0' : ''}${prevMonth}-${d < 10 ? '0' : ''}${d}`
    days.push({
      date: dateStr,
      day: d,
      isCurrent: false,
      checked: !!serviceMap.value[dateStr],
      disabled: true, // 不可点
      isPrev: true
    })
  }
  // 本月
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year.value}-${month.value < 10 ? '0' : ''}${month.value}-${d < 10 ? '0' : ''}${d}`
    const isBeforeToday = dayjs(dateStr).isBefore(today, 'day')
    days.push({
      date: dateStr,
      day: d,
      isCurrent: true,
      checked: !!serviceMap.value[dateStr],
      disabled: isBeforeToday,
      isPrev: false,
      isNext: false
    })
  }
  // 下月补位
  const total = days.length
  const nextMonth = month.value === 12 ? 1 : month.value + 1
  const nextYear = month.value === 12 ? year.value + 1 : year.value
  for (let i = 1; days.length < 42; i++) {
    const dateStr = `${nextYear}-${nextMonth < 10 ? '0' : ''}${nextMonth}-${i < 10 ? '0' : ''}${i}`
    days.push({
      date: dateStr,
      day: i,
      isCurrent: false,
      checked: !!serviceMap.value[dateStr],
      disabled: true, // 不可点
      isPrev: false,
      isNext: true
    })
  }
  return days
})

// 选中某天
function onSelectDay(day) {
  if (!day.isCurrent || day.disabled) return
  selectedDate.value = day.date
  if (serviceMap.value[day.date]) {
    timeSlots.value = JSON.parse(JSON.stringify(serviceMap.value[day.date]))
  } else {
    timeSlots.value = [
      { label: '上午', start: '', end: '', people: '' },
      { label: '下午', start: '', end: '', people: '' },
      { label: '晚上', start: '', end: '', people: '' }
    ]
  }
}

// 保存
const onSave = async () => {
  if (!selectedDate.value) return uni.$u.toast('请先选择日期')
  
  // 从选中日期中提取天数
  const selectedDay = dayjs(selectedDate.value).date()
  
  // 验证数据
  const hasData = timeSlots.value.some(slot => slot.start && slot.end && slot.people)
  if (!hasData) {
    uni.$u.toast('请至少填写一个时间段的信息')
    return
  }
  
  // 构建保存数据
  const saveData = {
    years: year.value,
    months: month.value,
    days: selectedDay,
    morning_start: timeSlots.value[0].start || '',
    morning_end: timeSlots.value[0].end || '',
    morning_num: timeSlots.value[0].people || 0,
    afternoon_start: timeSlots.value[1].start || '',
    afternoon_end: timeSlots.value[1].end || '',
    afternoon_num: timeSlots.value[1].people || 0,
    evening_start: timeSlots.value[2].start || '',
    evening_end: timeSlots.value[2].end || '',
    evening_num: timeSlots.value[2].people || 0
  }
  
  try {
    const res = await setServiceTime(saveData)
    if (res.code === 0) {
      uni.$u.toast('保存成功')
      // 更新本地数据
      serviceMap.value[selectedDate.value] = JSON.parse(JSON.stringify(timeSlots.value))
      // 重新获取数据以同步状态
      getServiceTimeListData()
      selectedDateStart.value = ''
      selectedDateEnd.value = ''
    } else {
      uni.$u.toast(res.msg || '保存失败')
    }
  } catch (error) {
    uni.$u.toast('保存失败')
  }
}

// 重置
const onReset = async () => {
  if (!selectedDate.value) {
    uni.$u.toast('请先选择日期')
    return
  }
  
  // 从选中日期中提取天数
  const selectedDay = dayjs(selectedDate.value).date()
  
  selectedDate.value = ''
  timeSlots.value = [
    { label: '上午', start: '', end: '', people: '' },
    { label: '下午', start: '', end: '', people: '' },
    { label: '晚上', start: '', end: '', people: '' }
  ]
  
  const res = await resetServiceTime({ 
    years: year.value, 
    months: month.value, 
    days: selectedDay 
  })
  
  if(res.code === 0) {
    uni.$u.toast('重置成功')
    getServiceTimeListData()
  }
}

// 切换年月
function prevMonth() {
  // 只允许切换到今天所在的年月及以后
  if (year.value === currentYear && month.value === currentMonth) {
    // 已经是本月，不能再往前
    return
  }
  if (month.value === 1) {
    year.value -= 1
    month.value = 12
  } else {
    month.value -= 1
  }
  // 切换后如果早于本月，则回到本月
  if (year.value < currentYear || (year.value === currentYear && month.value < currentMonth)) {
    year.value = currentYear
    month.value = currentMonth
  }
  // 重新获取数据
  getServiceTimeListData()
}

function nextMonth() {
  if (month.value === 12) {
    year.value += 1
    month.value = 1
  } else {
    month.value += 1
  }
  // 重新获取数据
  getServiceTimeListData()
}

function showTimePicker(idx, type) {
  if (type === 'start') {
    showTimePickerStart.value = true
    selectedIndexStart.value = idx
  } else {
    showTimePickerEnd.value = true
    selectedIndexEnd.value = idx
  }
}

function onSelectDayStart(e) {
  // 处理时间选择
  timeSlots.value[selectedIndexStart.value].start = e.value
  showTimePickerStart.value = false
}

function onSelectDayEnd(e) {
  // 处理时间选择
  timeSlots.value[selectedIndexEnd.value].end = e.value
  showTimePickerEnd.value = false
}

// 年选择
function openYearPicker() {
  showYearPicker.value = true
}

function onYearConfirm(e) {
  const y = parseInt(e.value[0])
  year.value = y
  // 月份自动跳到合法最小值
  if (year.value === currentYear && month.value < currentMonth) {
    month.value = currentMonth
  }
  showYearPicker.value = false
  // 重新获取数据
  getServiceTimeListData()
}

function onYearCancel() {
  showYearPicker.value = false
}

// 月选择
function openMonthPicker() {
  showMonthPicker.value = true
}

function onMonthConfirm(e) {
  let start = year.value === currentYear ? currentMonth : 1
  const m = parseInt(e.value[0])
  month.value = m
  showMonthPicker.value = false
  // 重新获取数据
  getServiceTimeListData()
}

function onMonthCancel() {
  showMonthPicker.value = false
}
</script>

<style lang="scss" scoped>
.service-time-container {
  min-height: 100vh;
  background: #fafafa;
  display: flex;
  flex-direction: column;
}
.navbar {
  display: flex;
  align-items: center;
  height: 88rpx;
  background: #ff3141;
  color: #fff;
  padding: 0 30rpx;
  .navbar-title {
    flex: 1;
    text-align: center;
    font-size: 36rpx;
    font-weight: 500;
  }
}
.date-switch-row {
  display: flex;
  align-items: center;
  padding: 30rpx 0 20rpx 30rpx;
  background: #ffffff;
  box-shadow: 0rpx 6rpx 12rpx 0px rgba(201, 201, 201, 0.16);
  margin-bottom: 20rpx;
  gap: 92rpx;
  .date-picker {
    display: flex;
    align-items: center;
    .label {
      margin-right: 6rpx;
    }
  }
}
.calendar-box {
  margin: 0 24rpx 24rpx 24rpx;
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  .calendar-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12rpx;
    font-size: 30rpx;
    color: #333;
  }
  .calendar-week {
    display: flex;
    justify-content: space-between;
    color: #999;
    font-size: 24rpx;
    margin-bottom: 8rpx;
    padding: 0 24rpx;
  }
  .calendar-days {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    .calendar-day {
      width: 100%;
      height: 64rpx;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border-radius: 12rpx;
      margin-bottom: 8rpx;
      color: #222; // 默认本月
      &.other-month {
        color: #ccc !important; // 非本月
      }
      &.disabled {
        color: #ccc !important;
        // background: #f5f5f5 !important;
        pointer-events: none;
      }
      &.active {
        background: #ff3141;
        color: #fff !important;
      }
      &.checked {
        position: relative;
        color: #ff3141;
        position: relative;
        .icon_mark {
          width: 26rpx;
          height: 20rpx;
          position: absolute;
          right: 4rpx;
          bottom: 6rpx;
        }
      }
    }
  }
}
.service-section {
  margin: 0 24rpx 24rpx 24rpx;
  .service-header-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 24rpx;
    .service-label {
      font-size: 28rpx;
      color: #333;
      text-align: left;
    }
  }
  .service-row-list {
    background: #ffffff;
    border-radius: 16rpx;
    padding: 24rpx;
    .service-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 2rpx solid #f6f6f6;
      padding: 24rpx 0;
      .service-time-left {
        display: flex;
        align-items: center;
        flex: 1;
        min-width: 0;
        .slot-label { width: 80rpx; flex-shrink: 0; }
        .time-picker { width: 120rpx; text-align: center; color: #666; }
        text { margin: 0 8rpx; }
      }
      .people-input {
        width: 170rpx;
        margin-left: 20rpx;
        padding: 8rpx;
        text-align: right;
        flex-shrink: 0;
      }
    }
  }
}
.btn-row {
  display: flex;
  justify-content: space-between;
  padding: 24rpx 24rpx 72rpx 24rpx;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #ffffff;
  box-shadow: 0px 0px 12rpx 0rpx rgba(238, 239, 241, 0.50);
  .reset-btn {
    flex: 1;
    background: #f5f5f5;
    color: #666;
    margin-right: 20rpx;
    border-radius: 12rpx;
    font-size: 32rpx;
    text-align: center;
    line-height: 90rpx;
  }
  .save-btn {
    flex: 1;
    background: #ff3141;
    color: #fff;
    border-radius: 12rpx;
    font-size: 32rpx;
    text-align: center;
    line-height: 90rpx;
  }
}
</style>
