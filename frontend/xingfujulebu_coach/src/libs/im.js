import TencentCloudChat from '@tencentcloud/chat';
import TIMUploadPlugin from 'tim-upload-plugin';
import appConfig from '@/config/app';
import { getIMUserSig } from '@/api/index.js';
import { ref } from 'vue';

let tim = null; // 用 let，方便后续赋值

const isReadyRef = ref(false);

// 初始化
async function init(userID) {
  if (tim) return tim; // 已初始化直接返回
  tim = TencentCloudChat.create({
    SDKAppID: appConfig.TENCENT_IM_APPID
  });
  tim.registerPlugin({ 'tim-upload-plugin': TIMUploadPlugin });
  tim.setLogLevel(0); // 关闭日志
  // 获取IM userSig
  const userSig = await getIMUserSigData();
  if (!userSig) throw new Error('获取 userSig 失败');
  await login(userID.toString(), userSig);
  // 等待 SDK_READY
  await new Promise(resolve => {
    if (tim.isReady()) resolve();
    else tim.once(TencentCloudChat.EVENT.SDK_READY, resolve);
  });
  return tim;
}

// 获取 tim 实例
function getTim() {
  return tim;
}

// 获取IM userSig
const getIMUserSigData = async () => {
  const res = await getIMUserSig();
  if (res.code === 0) {
    return res.data.userSig;
  }
  return '';
};

// 登录
function login(userID, userSig) {
  return tim.login({
    userID: userID,
    userSig: userSig
  });
}

// 登出
function logout() {
  if (tim) {
    tim.logout();
    tim = null; // 彻底销毁
  }
}

// 获取登录用户
const getLoginUser = () => {
  return tim.getLoginUser();
}

// 发送文本消息(群聊)
function sendTextMessage(to, text) {
  const message = tim.createTextMessage({
    to,
    conversationType: TencentCloudChat.TYPES.CONV_GROUP,
    payload: { text }
  });
  return tim.sendMessage(message);
}

// 发送音频消息(群聊)
function sendAudioMessage(to, audioPath, CustomData) {
  const message = tim.createAudioMessage({
    to,
    conversationType: TencentCloudChat.TYPES.CONV_GROUP,
    payload: { file: audioPath },
    cloudCustomData: CustomData
  });
  return tim.sendMessage(message);
}

// 获取消息列表
function getMessageList(groupID) {
  return tim.getMessageList({
    conversationID: groupID,
  });
}

// 监听新消息
function onMessageReceived(callback) {
  tim.on(TencentCloudChat.EVENT.MESSAGE_RECEIVED, event => {
    callback && callback(event.data);
  });
}

// 移除消息监听
function offMessageReceived(callback) {
  tim.off(TencentCloudChat.EVENT.MESSAGE_RECEIVED, callback);
}

// 群组
// - 创建群组 
// - options 参数
// - name: 群组名称
// - type: 群组类型 TencentCloudChat.TYPES.GRP_WORK（好友工作群，默认）
// * TencentCloudChat.TYPES.GRP_PUBLIC（陌生人社交群）
// * TencentCloudChat.TYPES.GRP_MEETING（临时会议群）
// * TencentCloudChat.TYPES.GRP_AVCHATROOM（直播群）
// * TencentCloudChat.TYPES.GRP_COMMUNITY（社群）
// - memberList: 群组成员列表 [{ userId: 'userID', role: TIM.TYPES.GRP_ROLE_MEMBER }]
// - inviteOption: 邀请进群处理方式 
// * TencentCloudChat.TYPES.INVITE_OPTIONS_FREE_ACCESS （无需审批直接邀请进群）
// * TencentCloudChat.TYPES.INVITE_OPTIONS_NEED_PERMISSION （需要群主 / 群管理员验证）
// * TencentCloudChat.TYPES.INVITE_OPTIONS_DISABLE_INVITE （禁止邀请）
function createGroup(groupName, maxMemberNum, groupMemberList) {
  return tim.createGroup({
    name: groupName,
    type: TencentCloudChat.TYPES.GRP_PUBLIC,
    joinOption: TencentCloudChat.TYPES.JOIN_OPTIONS_FREE_ACCESS,
    inviteOption: TencentCloudChat.TYPES.INVITE_OPTIONS_FREE_ACCESS,
    maxMemberNum: maxMemberNum,
    memberList: groupMemberList
  });
}

// - 解散群组
function dismissGroup(groupID) {
  return tim.dismissGroup(groupID);
}

// - 退出群组
function quitGroup(groupID) {
  return tim.quitGroup(groupID);
}

// 禁言整个群
function imResponse(groupID, muteAllMembers) {
  return tim.updateGroupProfile({
    groupID: groupID,
    muteAllMembers: muteAllMembers
  });
}

// 获取群资料
function getGroupProfile(groupID) {
  return tim.getGroupProfile(groupID);
}

// 申请加群
function joinGroup(groupID, reason) {
  return tim.joinGroup({
    groupID: groupID,
    applyMessage: reason
  });
}

// 修改群组资料
function updateGroupProfile(groupID, groupName) {
  return tim.updateGroupProfile({
    groupID: groupID,
    name: groupName
  });
}

// 获取群成员列表
function getGroupMemberList(groupID, offset, count, role) {
  return tim.getGroupMemberList({
    groupID: groupID,
    offset: offset,
    count: count,
    role: role
  });
}

// 添加群成员
function addGroupMember(groupID, userIDList) {
  return tim.addGroupMember({
    groupID: groupID,
    userIDList: userIDList
  }).catch(err => {
    console.log('err',err);
  });
}

// 禁言指定群成员
function muteGroupMember(groupID, userID, muteTime) {
  return tim.setGroupMemberMuteTime({
    groupID: groupID,
    userID: userID,
    muteTime: muteTime
  });
}

// SDK 是否 ready
function isReady() {
  return tim.isReady();
}

// 监听SDK_READY
function onReady(callback) {
  tim.on(TencentCloudChat.EVENT.SDK_READY, () => {
    isReadyRef.value = true;
    callback && callback();
  });
}

// 监听SDK_NOT_READY
function onNotReady(callback) {
  tim.on(TencentCloudChat.EVENT.SDK_NOT_READY, () => {
    isReadyRef.value = false;
    callback && callback();
  });
}

// 群事件监听
function onGroupListUpdated(callback) {
  tim.on(TencentCloudChat.EVENT.GROUP_LIST_UPDATED, event => {
    callback && callback(event.data);
  });
}

function waitForReady() {
  return new Promise((resolve) => {
    if (tim && tim.isReady()) {
      resolve();
    } else {
      tim.once(TencentCloudChat.EVENT.SDK_READY, resolve);
    }
  });
}

export default {
  getTim,
  init,
  waitForReady,
  login,
  logout,
  getLoginUser,
  sendTextMessage,
  sendAudioMessage,
  onMessageReceived,
  offMessageReceived,
  createGroup,
  dismissGroup,
  getGroupProfile,
  quitGroup,
  joinGroup,
  muteGroupMember,
  imResponse,
  updateGroupProfile,
  getGroupMemberList,
  addGroupMember,
  getMessageList,
  isReady,
  onReady,
  onNotReady,
  onGroupListUpdated
}; 