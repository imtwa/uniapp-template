<template>
    <uni-popup
        ref="popup"
        :is-mask-click="isMaskClick"
        mask-background-color="rgba(0, 0, 0, 0.3)"
        class="popup-form"
        :style="zIndex ? { zIndex } : undefined"
        :type="popupType"
        :safe-area="false"
        :background-color="backgroundColor"
        :border-radius="radius"
        @change="onChange">
        <view class="form" :class="{ 'form-overflow': overflow }" :style="formStyle">
            <view class="header">
                <view v-if="title" class="title">{{ title }}</view>
                <view v-if="hint" class="hint">{{ hint }}</view>
            </view>
            <view class="child-slot">
                <slot />
            </view>
            <view class="submit-btn-wrapper">
                <view v-if="showCancel" class="cancel-btn" @click="onCancel">
                    {{ cancelText }}
                </view>
                <view v-if="showSubmit" class="submit-btn" :class="{ disabled: !valid }" @click="onSubmit">
                    {{ submitText }}
                </view>
            </view>
        </view>
    </uni-popup>
</template>

<script lang="ts" setup>
    import { computed, ref, watch } from 'vue';

    interface Props {
        title?: string;
        hint?: string;
        cancelText?: string;
        submitText?: string;
        width?: string;
        height?: number;
        hideTabbar?: boolean;
        showSubmit?: boolean;
        showCancel?: boolean;
        isMaskClick?: boolean;
        popupType?: 'top' | 'bottom' | 'center' | 'left' | 'right';
        radius?: string;
        overflow?: boolean;
        zIndex?: number;
        backgroundColor?: string;
    }

    const props = withDefaults(defineProps<Props>(), {
        title: '',
        hint: '',
        cancelText: '取消',
        submitText: '确定',
        width: '100%',
        height: 450,
        hideTabbar: true,
        showSubmit: true,
        showCancel: false,
        isMaskClick: true,
        popupType: 'bottom',
        radius: '30px 30px 0 0',
        overflow: true,
        zIndex: 0,
        backgroundColor: '#ffffff'
    });

    const emit = defineEmits<{
        open: [];
        close: [];
        submit: [];
        cancel: [];
        validate: [];
    }>();

    const info = uni.getWindowInfo();

    const visible = defineModel<boolean>('visible', { required: true });
    const valid = defineModel<boolean>('valid', { default: true });

    const popup = ref<{ open: () => void; close: () => void } | null>(null);

    const popupHeight = computed(() => {
        const baseHeight = (props.height * info.screenWidth) / 375;
        return Math.min(baseHeight, info.safeArea.height - 44);
    });

    const formStyle = computed(() => ({
        width: props.width,
        height: `${popupHeight.value}px`
    }));

    function onChange(e: { show: boolean }) {
        visible.value = e.show;
    }

    function onCancel() {
        emit('cancel');
        visible.value = false;
    }

    function onSubmit() {
        if (valid.value) {
            emit('submit');
            visible.value = false;
        } else {
            emit('validate');
        }
    }

    watch(visible, value => {
        if (value) {
            emit('open');
            popup.value?.open();

            if (props.hideTabbar) {
                uni.hideTabBar();
            }
        } else {
            emit('close');
            popup.value?.close();

            if (props.hideTabbar) {
                setTimeout(() => uni.showTabBar(), 200);
            }
        }
    });
</script>

<style lang="scss" scoped>
    .popup-form {
        z-index: 101;
        display: flex;
        align-items: center;
        justify-content: flex-end;

        :deep(.uni-popup__wrapper) {
            overflow: visible;
        }
    }

    .form {
        display: flex;
        flex-direction: column;
        align-items: center;
        position: relative;
        box-sizing: border-box;
        width: 100%;
        padding: 64rpx 48rpx 48rpx;
        transition: height 200ms ease-in-out;

        &.form-overflow {
            overflow: hidden;
        }
    }

    .header {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        margin-bottom: 48rpx;
    }

    .title {
        flex: 1;
        font-size: 36rpx;
        font-weight: 700;
        color: $uni-text-color;
        line-height: 48rpx;
        text-align: center;
    }

    .hint {
        display: block;
        margin-top: 20rpx;
        font-size: 26rpx;
        color: $uni-text-color-grey;
        line-height: 38rpx;
        text-align: center;
    }

    .child-slot {
        position: relative;
        display: flex;
        flex-direction: column;
        flex: 1;
        align-items: center;
        width: 100%;
    }

    .submit-btn-wrapper {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 22rpx;
        margin-top: 32rpx;

        .cancel-btn,
        .submit-btn {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 256rpx;
            height: 88rpx;
            border-radius: 44rpx;
            font-size: 28rpx;
            font-weight: 600;
            line-height: 88rpx;
            text-align: center;
        }

        .cancel-btn {
            color: $uni-text-color;
            background-color: $uni-bg-color-grey;
            border: 1px solid $uni-border-color;
        }

        .submit-btn {
            color: #fff;
            background-color: $uni-color-primary;

            &.disabled {
                opacity: 0.5;
                pointer-events: none;
            }
        }
    }
</style>
