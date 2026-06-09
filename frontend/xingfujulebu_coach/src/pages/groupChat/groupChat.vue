<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-07-04 15:36:54
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-07-28 19:33:12
 * @FilePath: /xingfujulebu_coach/src/pages/groupChat/groupChat copy.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <view class="group-chat-container">
    <!-- 顶部导航栏 -->
    <view class="nav-bar" :style="{ height: headerHeight + 'px', paddingTop: statusBarHeight + 'px' }">
      <u-icon name="arrow-left" size="44rpx" color="#fff" @click="goBack" />
      <view class="title">{{ groupName }}（{{ memberCount }}）</view>
      <u-icon name="more-dot-fill" size="44rpx" color="#fff" @click="goToPersonnelPreview" />
    </view>

    <!-- 聊天消息区 -->
    <scroll-view scroll-y class="chat-list" :scroll-into-view="scrollToView">
      <view v-for="(msg, idx) in messageList.filter(m => m.type !== 'TIMCustomElem')" :key="msg.ID" :id="'msg-' + idx">
        <!-- 自己的消息 -->
        <view v-if="msg.flow === 'out'" class="msg-row self">
          <image class="avatar" :src="msg.avatar || '/static/images/default-avatar.png'" />
          <view class="msg-content">
            <view class="nickname-time">
              <text class="time">{{ formatTime(msg.time) }}</text>
              <text class="nickname ml-[15rpx]">{{ msg.nick || '匿名' }}</text>
            </view>
            <!-- 文本消息 -->
            <view v-if="msg.type === 'TIMTextElem'" class="bubble self-bubble">{{ msg.payload.text }}</view>
            <!-- 语音消息 -->
            <view v-if="msg.type === 'TIMSoundElem'" class="bubble self-bubble audio-bubble" @click="playAudio(msg)">
              <u-icon name="volume-fill" color="#fff" size="32rpx"
                :class="{'is-playing': playingMsgId === msg.ID}"></u-icon>
              <text class="audio-duration">{{ getAudioDuration(msg) }}''</text>
            </view>
            <!-- 群提示消息 -->
            <view v-if="msg.type === 'TIMGroupTipElem'" class="bubble self-bubble">
              <template
                v-if="msg.payload && msg.payload.operatorInfo && msg.payload.memberList && msg.payload.memberList.length">
                <text>{{ msg.payload.operatorInfo.nick || msg.payload.operatorInfo.userID }} 邀请
                  {{msg.payload.memberList.map(u => u.nick || u.userID).join('、')}} 加入群聊</text>
              </template>
              <template v-else>
                <text>群系统消息</text>
              </template>
            </view>
          </view>
        </view>
        <!-- 别人的消息 -->
        <view v-else class="msg-row other">
          <image class="avatar" :src="msg.avatar || '/static/images/default-avatar.png'" />
          <view class="msg-content">
            <view class="nickname-time">
              <text class="nickname">{{ msg.nick || '匿名' }}</text>
              <text class="time">{{ formatTime(msg.time) }}</text>
            </view>
            <!-- 文本消息 -->
            <view v-if="msg.type === 'TIMTextElem'" class="bubble other-bubble">{{ msg.payload.text }}</view>
            <!-- 语音消息 -->
            <view v-if="msg.type === 'TIMSoundElem'" class="bubble other-bubble audio-bubble" @click="playAudio(msg)">
              <u-icon name="volume" color="#333" size="32rpx" :class="{'is-playing': playingMsgId === msg.ID}"></u-icon>
              <text class="audio-duration">{{ getAudioDuration(msg) }}''</text>
              <view class="unread-dot" v-if="!msg.isRead"></view>
            </view>
            <!-- 群提示消息 -->
            <view v-if="msg.type === 'TIMGroupTipElem'" class="bubble self-bubble">
              <template
                v-if="msg.payload && msg.payload.operatorInfo && msg.payload.memberList && msg.payload.memberList.length">
                <text>{{ msg.payload.operatorInfo.nick || msg.payload.operatorInfo.userID }} 邀请
                  {{msg.payload.memberList.map(u => u.nick || u.userID).join('、')}} 加入群聊</text>
              </template>
              <template v-else>
                <text>群系统消息</text>
              </template>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 底部输入栏 -->
    <view class="input-bar">
      <view class="mode-switch" @click="switchInputMode">
        <image class="mode-switch-icon"
          :src="inputMode === 'text' ? '/static/images/mic.png' : '/static/images/keyboard.png'" />
      </view>
      <input v-if="inputMode === 'text'" class="input" v-model="inputText" placeholder="请输入内容" @confirm="sendMsg"
        confirm-type="send" />
      <view v-else class="record-btn" @touchstart="handleRecordStart" @touchend="handleRecordStop">按住 说话</view>
      <view class="send-btn" @click="sendMsg" v-show="inputMode === 'text' && inputText">发送</view>
    </view>

    <!-- 录音动画 -->
    <view class="recording-overlay" v-if="isRecording">
      <u-icon name="mic" color="#fff" size="80rpx"></u-icon>
      <text class="recording-text">正在录音...</text>
    </view>
  </view>
</template>

<script setup>
import TencentCloudChat from '@tencentcloud/chat';
import { useUserStore } from '@/store/modules/user';
import { ref, onMounted, nextTick, onUnmounted } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import dayjs from 'dayjs';
import im from '@/libs/im';

const inputMode = ref('text'); // 'text' 或 'voice'
const isRecording = ref(false);
const recorderManager = ref(null);
const innerAudioContext = ref(null);
const playingMsgId = ref(null); // 正在播放的消息ID

const groupName = ref('');
const memberCount = ref(0);
const inputText = ref('');
const messageList = ref([]);
const groupId = ref('');
const scrollToView = ref('');
const headerHeight = ref(0);
const statusBarHeight = ref(0);

// 返回上一页
const goBack = () => {
  uni.navigateBack();
};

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

// 跳转预览页面
const goToPersonnelPreview = () => {
  uni.navigateTo({
    url: '/pages/personnelPreview/personnelPreview?groupID=' + groupId.value
  });
}

// 格式化时间
const formatTime = (timestamp) => {
  return dayjs(Number(timestamp) * 1000).format('YYYY-MM-DD HH:mm');
};

// 监听群消息
const onGroupMessageReceived = (event) => {
  // TIM.EVENT.MESSAGE_RECEIVED
  const newMessages = Array.isArray(event.data) ? event.data : [event.data];
  newMessages.forEach(msg => {
    // 只接收当前群组的消息
    if (msg.conversationID === `GROUP${groupId.value}`) {
      messageList.value.push(msg);
    }
  });
  nextTick(() => {
    scrollToView.value = 'msg-' + (messageList.value.length - 1);
  });
};

// 获取消息列表(移除过滤)
const getMessageList = async (groupID) => {
  const IM_res = await im.getMessageList(`GROUP${groupID}`);
  console.log('IM_res',IM_res);
  messageList.value = IM_res.data.messageList;
};

// 切换输入模式
const switchInputMode = () => {
  inputMode.value = inputMode.value === 'text' ? 'voice' : 'text';
};

// 开始录音
const handleRecordStart = () => {
  isRecording.value = true;
  recorderManager.value.start({ format: 'mp3' });
};

// 结束录音
const handleRecordStop = () => {
  isRecording.value = false;
  recorderManager.value.stop(); // onStop回调会自动触发
};

// 发送语音消息
const sendAudioMsg = async (tempFilePath, duration) => {
  const audioFile = { tempFilePath: tempFilePath, duration: Math.ceil(duration / 1000) };
  const res = await im.sendAudioMessage(groupId.value, audioFile, duration);
  if (res.code === 0) {
    messageList.value.push(res.data.message);
    nextTick(() => {
      scrollToView.value = 'msg-' + (messageList.value.length - 1);
    });
  } else {
    uni.showToast({ title: '语音发送失败', icon: 'none' });
  }
};

// 播放语音
const playAudio = (msg) => {
  if (playingMsgId.value === msg.ID) {
    innerAudioContext.value.stop();
    return;
  }
  
  innerAudioContext.value.src = msg.payload.url;
  innerAudioContext.value.play();
  playingMsgId.value = msg.ID;

  // 如果是收到的未读消息，标记为已读
  if (msg.flow === 'in' && !msg.isRead) {
    im.setMessageRead(msg.conversationID);
    // 更新本地状态
    const targetMsg = messageList.value.find(item => item.ID === msg.ID);
    if (targetMsg) {
      targetMsg.isRead = true;
    }
  }
};

// 发送消息
const sendMsg = async () => {
  if (!inputText.value.trim()) return;
  const IM_res = await im.sendTextMessage(groupId.value, inputText.value);
  console.log(IM_res);
  if (IM_res.code === 0) {
    messageList.value.push(IM_res.data.message);
    inputText.value = '';
    nextTick(() => {
      scrollToView.value = 'msg-' + (messageList.value.length - 1);
    });
  }
};

// 获取语音时长，优先 cloudCustomData
function getAudioDuration(msg) {
  // cloudCustomData 可能是字符串，需要转为数字
  if (msg.cloudCustomData && !isNaN(Number(msg.cloudCustomData))) {
    return (Number(msg.cloudCustomData) / 1000).toFixed(2);
  }
  // payload.second 兼容
  if (msg.payload && msg.payload.second) {
    return (Number(msg.payload.second) / 1000).toFixed(2);
  }
  return '1.00';
}

onLoad((options) => {
  getSystemInfo();
  if (options.groupObj) {
    const groupObj = JSON.parse(options.groupObj);
    groupId.value = groupObj.group_id;
    groupName.value = groupObj.group_name;
    memberCount.value = groupObj.maxmembercount;
    getMessageList(groupObj.group_id);
  }
});

onMounted(() => {
  im.onReady(() => {
    console.log('im.onReady');
  })
  // 初始化录音管理器
  recorderManager.value = uni.getRecorderManager();
  recorderManager.value.onStop((res) => {
    if (!res || !res.tempFilePath) {
      uni.showToast({ title: '录音失败，请重试', icon: 'none' });
      return;
    }
    if (res.duration < 1000) {
      uni.showToast({ title: '录音时间太短', icon: 'none' });
      return;
    }
    sendAudioMsg(res.tempFilePath, res.duration);
  });

  // 初始化音频播放器
  innerAudioContext.value = uni.createInnerAudioContext();
  innerAudioContext.value.onEnded(() => {
    playingMsgId.value = null;
  });
  innerAudioContext.value.onStop(() => {
    playingMsgId.value = null;
  });
  innerAudioContext.value.onError(() => {
    playingMsgId.value = null;
    uni.showToast({ title: '语音播放失败', icon: 'none' });
  });

  nextTick(() => {
    scrollToView.value = 'msg-' + (messageList.value.length - 1);
  });
  im.onMessageReceived(onGroupMessageReceived, this);
});

onUnmounted(() => {
  im.offMessageReceived(onGroupMessageReceived, this);
  if (innerAudioContext.value) {
    innerAudioContext.value.destroy();
  }
});
</script>

<style lang="scss" scoped>
.group-chat-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #fafafa;
}
.nav-bar {
  height: 60px;
  flex-shrink: 0;
  background: #fc2642;
  color: #fff;
  display: flex;
  align-items: center;
  padding: 0 20rpx;
  justify-content: space-between;
  .title {
    font-size: 32rpx;
    font-weight: bold;
    flex: 1;
    text-align: center;
  }
}
.chat-list {
  flex: 1;
  overflow: auto;
  padding: 24rpx 0;
  background: #fafafa;
}
.msg-row {
  display: flex;
  align-items: flex-start;
  margin: 24rpx 24rpx 0 24rpx;
  .avatar {
    width: 64rpx;
    height: 64rpx;
    border-radius: 50%;
    margin-right: 16rpx;
  }
  .msg-content {
    .nickname-time {
      display: flex;
      align-items: center;
      margin-bottom: 8rpx;
      .nickname {
        font-size: 24rpx;
        color: #333;
        margin-right: 16rpx;
      }
      .time {
        font-size: 20rpx;
        color: #999;
      }
    }
    .bubble {
      display: inline-block;
      padding: 18rpx 28rpx;
      border-radius: 16rpx;
      font-size: 28rpx;
      max-width: 480rpx;
      word-break: break-all;
    }
    .self-bubble {
      background: #fc2642;
      color: #fff;
      margin-left: auto;
    }
    .other-bubble {
      background: #fff;
      color: #333;
      border: 1rpx solid #eee;
    }
  }
}
.msg-row.self {
  flex-direction: row-reverse;
  .avatar {
    margin-left: 16rpx;
    margin-right: 0;
  }
  .msg-content {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    .self-bubble {
      margin-right: 0;
    }
  }
}
.input-bar {
  flex-shrink: 0;
  background: #fff;
  border-top: 1rpx solid #eee;
  padding: 24rpx 24rpx 62rpx 24rpx;
  box-shadow: 0px -6rpx 10rpx 0rpx rgba(224, 224, 224, 0.17);
  display: flex;
  align-items: center;

  .mode-switch {
    margin-right: 16rpx;
    .mode-switch-icon {
      width: 40rpx;
      height: 40rpx;
    }
  }
  
  .record-btn {
    flex: 1;
    height: 70rpx;
    line-height: 70rpx;
    text-align: center;
    background: #f5f5f5;
    border-radius: 8rpx;
    font-size: 28rpx;
    color: #333;
    border: 1rpx solid #ddd;
    &:active {
      background: #e0e0e0;
    }
  }

  .input {
    flex: 1;
    height: 70rpx;
    background: #f5f5f5;
    border-radius: 8rpx;
    padding: 0 24rpx;
    font-size: 28rpx;
    margin-right: 16rpx;
    border: none;
  }
  .send-btn {
    background: #fc2642;
    color: #fff;
    font-size: 28rpx;
    border-radius: 8rpx;
    padding: 0 32rpx;
    height: 70rpx;
    line-height: 70rpx;
    border: none;
  }
}

.bubble.audio-bubble {
  display: flex;
  align-items: center;
  .audio-duration {
    margin: 0 10rpx;
  }
  .unread-dot {
    width: 16rpx;
    height: 16rpx;
    background-color: #fa3534;
    border-radius: 50%;
  }
}

.recording-overlay {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: rgba(0, 0, 0, 0.6);
  color: #fff;
  padding: 40rpx;
  border-radius: 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 999;
  .recording-text {
    margin-top: 20rpx;
    font-size: 26rpx;
  }
}

@keyframes playing {
  0% { transform: scale(1); }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); }
}

.is-playing {
  animation: playing 1s infinite;
}
</style>
