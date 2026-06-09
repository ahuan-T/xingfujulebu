<!--
 * @Author: chenshouliang m17635645973@163.com
 * @Date: 2025-06-25 20:30:22
 * @LastEditors: chenshouliang m17635645973@163.com
 * @LastEditTime: 2025-06-25 20:30:26
 * @FilePath: /xingfujulebu_coach/src/components/InviteTree.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <view class="tree">
    <view class="tree-list">
      <template v-for="item in list" :key="item.invite_id">
        <view class="tree-item">
          <view class="tree-node">
            <text class="tree-name">{{ item.invite_name }}</text>
            <text class="tree-time" v-if="item.created_at">{{ item.created_at }}</text>
          </view>
          <!-- 递归渲染子节点 -->
          <view
            v-if="item.child && item.child.length"
            class="tree-list"
          >
            <!-- 这里直接用模板递归，不用组件递归 -->
            <template v-for="child in item.child" :key="child.invite_id">
              <view class="tree-item">
                <view class="tree-node">
                  <text class="tree-name">{{ child.invite_name }}</text>
                  <text class="tree-time" v-if="child.created_at">{{ child.created_at }}</text>
                </view>
                <view
                  v-if="child.child && child.child.length"
                  class="tree-list"
                >
                  <!-- 递归到第三层 -->
                  <InviteTree :list="child.child" />
                </view>
              </view>
            </template>
          </view>
        </view>
      </template>
    </view>
  </view>
</template>

<script setup>
defineOptions({ name: 'InviteTree' })
const props = defineProps({
  list: {
    type: Array,
    required: true
  }
})
</script>

<style scoped>
.tree {
  /* 外层包裹 */
  padding-left: 0;
  background: #fafafa;
  border-radius: 16rpx;
  padding: 16rpx;
}
.tree-list {
  position: relative;
  margin-left: 0;
  padding-left: 0;
}
.tree-item {
  position: relative;
  margin-bottom: 18rpx;
  padding-left: 0;
}
.tree-item::before {
  /* 横线 */
  content: '';
  position: absolute;
  left: -20rpx;
  top: 22rpx;
  width: 20rpx;
  height: 2rpx;
  background: #e0e0e0;
  display: block;
}
.tree-node {
  display: flex;
  align-items: center;
  color: #5c6370;
  font-size: 30rpx;
  position: relative;
}
.tree-name {
  color: #3a3a3a;
  font-weight: 500;
  margin-right: 12rpx;
}
.tree-time {
  color: #b0b0b0;
  font-size: 24rpx;
}
.tree .tree-list .tree-list {
  /* 子树竖线 */
  margin-left: 40rpx;
  padding-left: 30rpx;
  border-left: 2rpx solid #e0e0e0;
}
</style> 