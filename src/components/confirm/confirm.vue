<template>
    <uni-popup
        ref="popup"
        class="confirm-popup"
        type="center"
        :is-mask-click="maskClosable"
        :mask-background-color="maskColor"
        :border-radius="borderRadius"
        @change="onChange">
        <view class="confirm" :style="confirmStyle">
            <view class="confirm-body">
                <view v-if="title" class="confirm-header">
                    <view class="confirm-title">{{ title }}</view>
                </view>

                <view v-if="content" class="confirm-message">
                    <template v-for="(seg, i) in contentSegments" :key="i">
                        <view v-if="seg.bold" class="confirm-message-bold">{{ seg.text }}</view>
                        <view v-else>{{ seg.text }}</view>
                    </template>
                </view>
                <slot v-else name="default" />

                <view class="confirm-btns">
                    <view v-if="cancelText" class="confirm-btn cancel-btn" @click="onCancel">
                        {{ cancelText }}
                    </view>
                    <view class="confirm-btn ok-btn" @click="onOk">
                        {{ okText }}
                    </view>
                </view>
            </view>
        </view>
    </uni-popup>
</template>

<script lang="ts" setup>
    import { computed, ref, watch } from 'vue';

    interface Props {
        title?: string;
        content?: string;
        okText?: string;
        cancelText?: string;
        width?: number;
        maskClosable?: boolean;
        borderRadius?: string;
        maskColor?: string;
    }

    const props = withDefaults(defineProps<Props>(), {
        title: '提示',
        content: '',
        okText: '确定',
        cancelText: '取消',
        width: 0,
        maskClosable: true,
        borderRadius: '24rpx',
        maskColor: 'rgba(0, 0, 0, 0.4)'
    });

    const emit = defineEmits<{
        open: [];
        close: [];
        ok: [];
        cancel: [];
    }>();

    const visible = defineModel<boolean>('visible', { required: true });
    const popup = ref<{ open: () => void; close: () => void } | null>(null);

    const screenWidth = uni.getWindowInfo().screenWidth;

    const confirmStyle = computed(() => ({
        width: `${props.width || screenWidth - 80}px`
    }));

    /** 解析 content 中的 **xxx** 为粗体段 */
    const contentSegments = computed(() => {
        if (!props.content) return [];
        const segments: Array<{ text: string; bold: boolean }> = [];
        const regex = /\*\*([^*]+)\*\*/g;
        let lastIndex = 0;
        let match: RegExpExecArray | null;
        while ((match = regex.exec(props.content)) !== null) {
            if (match.index > lastIndex) {
                segments.push({ text: props.content.slice(lastIndex, match.index), bold: false });
            }
            segments.push({ text: match[1], bold: true });
            lastIndex = match.index + match[0].length;
        }
        if (lastIndex < props.content.length) {
            segments.push({ text: props.content.slice(lastIndex), bold: false });
        }
        return segments;
    });

    function onChange(e: { show: boolean }) {
        visible.value = e.show;
    }

    function onOk() {
        close();
        emit('ok');
    }

    function onCancel() {
        close();
        emit('cancel');
    }

    function open() {
        visible.value = true;
        popup.value?.open();
        emit('open');
    }

    function close() {
        visible.value = false;
        popup.value?.close();
        emit('close');
    }

    watch(visible, value => {
        if (value) {
            open();
        } else {
            close();
        }
    });

    defineExpose({ open, close });
</script>

<style lang="scss" scoped>
    .confirm-popup {
        z-index: 100;

        :deep(.uni-popup__wrapper) {
            display: flex;
            align-items: center;
            justify-content: center;
        }
    }

    .confirm {
        box-sizing: border-box;
        padding: 64rpx 40rpx 48rpx;
        background-color: $uni-bg-color;
    }

    .confirm-body {
        display: flex;
        flex-direction: column;
        align-items: center;
    }

    .confirm-header {
        margin-bottom: 24rpx;
        text-align: center;
    }

    .confirm-title {
        font-size: 36rpx;
        font-weight: 600;
        color: $uni-text-color;
        line-height: 48rpx;
    }

    .confirm-message {
        flex: 1;
        display: block;
        font-size: 28rpx;
        color: $uni-text-color;
        text-align: center;
        line-height: 40rpx;
    }

    .confirm-message-bold {
        font-weight: 600;
        color: $uni-text-color;
    }

    .confirm-btns {
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        gap: 24rpx;
        margin-top: 48rpx;
        width: 100%;
    }

    .confirm-btn {
        display: flex;
        flex: 1;
        align-items: center;
        justify-content: center;
        height: 88rpx;
        border-radius: 44rpx;
        font-size: 30rpx;
        font-weight: 500;
        line-height: 88rpx;
        text-align: center;
    }

    .ok-btn {
        color: #fff;
        background-color: $uni-color-primary;
    }

    .cancel-btn {
        color: $uni-text-color;
        background-color: $uni-bg-color-grey;
        border: 1px solid $uni-border-color;
    }
</style>
