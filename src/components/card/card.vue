<template>
    <view class="card" :class="{ 'card-shadow': shadow, 'card-clickable': clickable }" @click="onClick">
        <image v-if="cover" class="card-cover" :src="cover" mode="aspectFill" />
        <view class="card-body">
            <view v-if="title || $slots.title" class="card-title">
                <slot name="title">
                    <view>{{ title }}</view>
                </slot>
            </view>
            <view v-if="description || $slots.default" class="card-desc">
                <slot name="default">
                    <view>{{ description }}</view>
                </slot>
            </view>
            <view v-if="$slots.footer" class="card-footer">
                <slot name="footer" />
            </view>
        </view>
    </view>
</template>

<script lang="ts" setup>
    interface Props {
        title?: string;
        description?: string;
        cover?: string;
        shadow?: boolean;
        clickable?: boolean;
    }

    withDefaults(defineProps<Props>(), {
        title: '',
        description: '',
        cover: '',
        shadow: true,
        clickable: false
    });

    const emit = defineEmits<{
        click: [];
    }>();

    function onClick() {
        emit('click');
    }
</script>

<style lang="scss" scoped>
    .card {
        box-sizing: border-box;
        overflow: hidden;
        background-color: $uni-bg-color;
        border-radius: 16rpx;

        &.card-shadow {
            box-shadow: 0 4rpx 16rpx 0 rgba(0, 0, 0, 0.06);
        }

        &.card-clickable {
            &:active {
                opacity: 0.85;
            }
        }
    }

    .card-cover {
        width: 100%;
        display: block;
    }

    .card-body {
        padding: 24rpx;
    }

    .card-title {
        font-size: 30rpx;
        font-weight: 600;
        color: $uni-text-color;
        line-height: 42rpx;
        margin-bottom: 8rpx;
    }

    .card-desc {
        font-size: 26rpx;
        color: $uni-text-color-grey;
        line-height: 38rpx;
    }

    .card-footer {
        margin-top: 20rpx;
    }
</style>
