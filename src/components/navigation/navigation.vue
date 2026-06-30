<template>
    <view class="nav-container" :class="{ 'nav-hide': hide }" :style="!fixed ? 'position: static' : ''">
        <view class="nav-wrapper" :class="{ 'nav-blur': blur }" :style="wrapperStyle">
            <view class="nav-left" @click="onLeftClick">
                <slot v-if="showLeft" name="left" :data="props">
                    <view class="nav-btn-back">
                        <app-icon type="chevron-left" :size="36" color="#18182f" />
                    </view>
                </slot>
            </view>

            <view class="nav-center" :class="{ 'nav-center--center': alignCenter, 'nav-center--hint': !!hint }">
                <slot :data="props">
                    <view class="nav-title">{{ title }}</view>
                    <view v-if="hint" class="nav-hint">{{ hint }}</view>
                </slot>
            </view>

            <view class="nav-right" @click="onRightClick">
                <slot v-if="showRight" name="right" :data="props" />
            </view>
        </view>
    </view>

    <view v-if="fixed && placeholder" class="nav-placeholder" :style="{ height: `${navHeight}px` }" />
</template>

<script lang="ts" setup>
    import { computed, ref } from 'vue';

    interface Props {
        class?: string;
        /** 是否固定在顶部 */
        fixed?: boolean;
        /** 标题文本 */
        title?: string;
        /** 副标题/提示文本 */
        hint?: string;
        /** 当滚动超过此值时显示标题 */
        showTitleScrollDelta?: number;
        /** 背景色 */
        bgcolor?: string;
        /** 是否显示左侧按钮 */
        showLeft?: boolean;
        /** 是否显示右侧区域 */
        showRight?: boolean;
        /** 标题是否居中 */
        alignCenter?: boolean;
        /** 是否隐藏 */
        hide?: boolean;
        /** 是否生成占位元素 */
        placeholder?: boolean;
        /** 是否启用毛玻璃效果 */
        blur?: boolean;
        /** 自定义返回逻辑，返回 true 表示已自行处理 */
        onBack?: () => boolean;
    }

    const props = withDefaults(defineProps<Props>(), {
        fixed: true,
        title: '',
        hint: '',
        showTitleScrollDelta: 0,
        showLeft: true,
        showRight: false,
        alignCenter: false,
        hide: false,
        placeholder: true,
        blur: false
    });

    const emit = defineEmits<{
        leftclick: [];
        rightclick: [];
    }>();

    const info = uni.getWindowInfo();
    const navHeight = info.safeArea.top + 44;

    const wrapperStyle = computed(() => {
        const style: Record<string, string> = {
            position: props.fixed ? 'fixed' : 'static',
            paddingTop: `${info.safeArea.top}px`
        };
        if (props.bgcolor) {
            style.background = props.bgcolor;
        }
        return style;
    });

    function onLeftClick() {
        if (props.onBack) {
            if (props.onBack()) {
                return;
            }
            emit('leftclick');
        } else {
            uni.navigateBack();
        }
    }

    function onRightClick() {
        emit('rightclick');
    }
</script>

<style lang="scss" scoped>
    .nav-container {
        z-index: 98;
        position: relative;
        left: 0;
        top: 0;
        right: 0;

        &.nav-hide {
            visibility: hidden;
        }
    }

    .nav-wrapper {
        left: 0;
        right: 0;
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        box-sizing: border-box;
        gap: 32rpx;
        width: 750rpx;
        height: calc(44px + var(--safe-area-inset-top));
        padding-inline: 32rpx;
        transition: background 250ms ease-in-out;

        &.nav-blur {
            background: linear-gradient(180deg, #ffffffcc 0%, #ffffffcc 70%, #ffffff00 100%);
            backdrop-filter: blur(20rpx);
            -webkit-backdrop-filter: blur(20rpx);
        }
    }

    .nav-left,
    .nav-right {
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: center;
        min-width: 40px;
        height: 40px;
    }

    .nav-btn-back {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        color: $uni-text-color;
        border: 1rpx solid #ffffff;
        background-color: rgba(255, 255, 255, 0.6);
        box-shadow: 0 0 24rpx 0 rgba(30, 44, 166, 0.08);
    }

    .nav-center {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: flex-start;

        &.nav-center--center {
            justify-content: center;
        }

        &.nav-center--hint {
            flex-direction: column;
            align-items: flex-start;
            justify-content: center;
            gap: 4px;
            height: 44px;

            .nav-title {
                height: 14px;
                line-height: 14px;
            }
        }
    }

    .nav-title {
        overflow: hidden;
        display: -webkit-box;
        height: 44px;
        text-overflow: ellipsis;
        -webkit-line-clamp: 1;
        -webkit-box-orient: vertical;
        font-size: 17px;
        font-weight: 600;
        color: $uni-text-color;
        line-height: 44px;
    }

    .nav-hint {
        font-size: 12px;
        color: $uni-text-color-grey;
        line-height: 1;
    }

    .nav-placeholder {
        height: calc(44px + var(--safe-area-inset-top));
    }
</style>
