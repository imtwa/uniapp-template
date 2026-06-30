<template>
    <uni-popup
        ref="popup"
        type="bottom"
        :is-mask-click="isMaskClick"
        :safe-area="safeArea"
        :class="['draggable-popup', popupClass]"
        :mask-background-color="maskBackgroundColor"
        :border-radius="borderRadius"
        :background-color="backgroundColor"
        @change="onChange">
        <view
            class="draggable-popup__panel"
            @touchstart="onHeadTouchStart"
            @touchmove="onHeadTouchMove"
            @touchend="onHeadTouchEnd"
            @touchcancel="onHeadTouchEnd">
            <view class="draggable-popup__head" :style="headStyle">
                <slot name="head">
                    <view v-if="title" class="draggable-popup__title">{{ title }}</view>
                </slot>
            </view>
            <view class="draggable-popup__body">
                <slot :body-height="bodyHeightPx" />
            </view>
        </view>
    </uni-popup>
</template>

<script lang="ts" setup>
    import { computed, nextTick, ref, watch } from 'vue';

    const props = withDefaults(
        defineProps<{
            title?: string;
            /** 顶部拖拽区高度（rpx） */
            headHeightRpx?: number;
            /** 向下拖拽超过该距离（px）则关闭 */
            closeThresholdPx?: number;
            isMaskClick?: boolean;
            safeArea?: boolean;
            popupClass?: string;
            backgroundColor?: string;
            maskBackgroundColor?: string;
            borderRadius?: string;
            /** 是否显示顶部拖拽条 */
            showDragHandle?: boolean;
        }>(),
        {
            title: '',
            headHeightRpx: 136,
            closeThresholdPx: 50,
            isMaskClick: true,
            safeArea: true,
            popupClass: '',
            backgroundColor: '#ffffff',
            maskBackgroundColor: 'rgba(0, 0, 0, 0.3)',
            borderRadius: '32rpx 32rpx 0 0',
            showDragHandle: true
        }
    );

    const emit = defineEmits<{
        close: [];
        open: [];
    }>();

    const visible = defineModel<boolean>('visible', { default: false });

    const popup = ref<{ open: () => void; close: () => void } | null>(null);

    const dragStartY = ref(0);
    const dragDeltaY = ref(0);
    const isHeadDragging = ref(false);

    const win = uni.getWindowInfo();

    const headStyle = computed(() => ({
        height: `${props.headHeightRpx}rpx`,
        background: props.backgroundColor,
        borderRadius: props.borderRadius,
        '--draggable-popup-handle-display': props.showDragHandle ? 'block' : 'none'
    }));

    const bodyHeightPx = computed(
        () =>
            win.screenHeight -
            win.statusBarHeight -
            (win.safeAreaInsets?.bottom ?? 0) -
            uni.upx2px(props.headHeightRpx) -
            dragDeltaY.value
    );

    function onChange(e: { show: boolean }) {
        visible.value = e.show;
        if (e.show) {
            emit('open');
        } else {
            emit('close');
        }
    }

    function close() {
        visible.value = false;
        popup.value?.close();
    }

    function resetHeadDrag() {
        isHeadDragging.value = false;
        dragDeltaY.value = 0;
        dragStartY.value = 0;
    }

    function onHeadTouchStart(e: TouchEvent) {
        if (!e.touches?.length) return;
        isHeadDragging.value = true;
        dragStartY.value = e.touches[0].clientY;
        dragDeltaY.value = 0;
    }

    function onHeadTouchMove(e: TouchEvent) {
        if (!isHeadDragging.value || !e.touches?.length) return;
        const delta = e.touches[0].clientY - dragStartY.value;
        dragDeltaY.value = Math.max(0, delta);
    }

    function onHeadTouchEnd() {
        if (!isHeadDragging.value) return;
        if (dragDeltaY.value >= props.closeThresholdPx) {
            close();
        } else {
            resetHeadDrag();
        }
    }

    watch(visible, v => {
        if (v) {
            resetHeadDrag();
            nextTick(() => popup.value?.open());
        } else {
            popup.value?.close();
            setTimeout(() => resetHeadDrag(), 300);
        }
    });

    defineExpose({
        close,
        bodyHeightPx
    });
</script>

<style lang="scss" scoped>
    .draggable-popup {
        z-index: 101;

        :deep(.uni-popup__wrapper) {
            overflow: visible;
        }
    }

    .draggable-popup__panel {
        width: 100%;
        will-change: transform;
    }

    .draggable-popup__head {
        position: relative;
        box-sizing: border-box;
        width: 100%;
        padding: 56rpx 0 24rpx;
        touch-action: none;

        &::before {
            content: '';
            display: var(--draggable-popup-handle-display, block);
            position: absolute;
            top: 16rpx;
            left: 50%;
            width: 64rpx;
            height: 8rpx;
            background: rgba(0, 0, 0, 0.15);
            border-radius: 8rpx;
            transform: translateX(-50%);
        }
    }

    .draggable-popup__title {
        display: block;
        box-sizing: border-box;
        width: 100%;
        font-size: 36rpx;
        font-weight: 700;
        color: $uni-text-color;
        text-align: center;
    }

    .draggable-popup__body {
        width: 100%;
    }
</style>
