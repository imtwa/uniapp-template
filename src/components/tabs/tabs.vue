<template>
    <view class="tabs" :class="{ bar: mode === 1, capsule: mode === 0 }" :style="tabsStyle">
        <view
            v-if="indicatorWidth > 0"
            class="tabs-indicator"
            :class="{ 'capsule-indicator': mode === 0, 'bar-indicator': mode === 1 }"
            :style="indicatorStyle" />
        <view
            v-for="(item, index) in items"
            :key="item.name"
            class="tabs-item"
            :style="{ width: `${itemWidth * 2}rpx` }"
            @click="onClick(index)">
            <view class="tabs-item-name" :class="{ 'tabs-item-name-active': activeIndex === index }">
                {{ item.name }}
            </view>
        </view>
    </view>
</template>

<script lang="ts" setup>
    import { computed, ref, watch } from 'vue';

    export interface TabsItem {
        name: string;
        active: boolean;
    }

    interface Props {
        items: TabsItem[];
        activeIndex?: number;
        /** 单个 tab 宽度（px），默认 108 */
        itemWidth?: number;
        /** 指示器宽度（px），默认根据 mode 自动计算 */
        indicatorWidth?: number;
        /** 0: capsule 胶囊模式, 1: bar 下划线模式 */
        mode?: 0 | 1;
    }

    const props = withDefaults(defineProps<Props>(), {
        activeIndex: 0,
        itemWidth: 108,
        indicatorWidth: 0,
        mode: 0
    });

    const emit = defineEmits<{
        change: [index: number, item: TabsItem];
    }>();

    const activeIndex = ref(props.activeIndex);

    const _indicatorWidth = computed(() => {
        if (props.indicatorWidth) return props.indicatorWidth;
        if (props.mode === 0) return props.itemWidth;
        return 20;
    });

    const indicatorWidth = computed(() => _indicatorWidth.value);

    const tabsStyle = computed(() => ({
        width: `${props.itemWidth * props.items.length * 2 + 8}rpx`
    }));

    const indicatorStyle = computed(() => ({
        width: `${indicatorWidth.value * 2}rpx`,
        left: `${activeIndex.value * props.itemWidth * 2 + (props.itemWidth - indicatorWidth.value) + 2}rpx`
    }));

    function onClick(index: number) {
        if (index !== activeIndex.value) {
            activeIndex.value = index;
            emit('change', index, props.items[index]);
        }
    }

    watch(
        () => props.activeIndex,
        index => {
            activeIndex.value = index;
        }
    );
</script>

<style lang="scss" scoped>
    .tabs {
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: center;
        position: relative;
        height: 72rpx;

        &-indicator {
            z-index: 1;
            position: absolute;
            transition: left 100ms ease-in-out;
        }

        &-item {
            z-index: 2;
            position: relative;
            text-align: center;
        }

        &-item-name {
            justify-items: center;
            height: 64rpx;
            font-size: 28rpx;
            color: $uni-text-color-grey;
            line-height: 64rpx;
            text-align: center;
            transition: color 0.2s;

            &-active {
                font-weight: 600;
                color: $uni-text-color;
            }
        }

        /* 胶囊模式 */
        &.capsule {
            background: $uni-bg-color-grey;
            border-radius: 36rpx;

            .capsule-indicator {
                left: 4rpx;
                top: 4rpx;
                height: 64rpx;
                border-radius: 28rpx;
                background-color: $uni-bg-color;
                box-shadow: 0 2rpx 6rpx 0 rgba(45, 53, 72, 0.1);
            }

            .tabs-item-name {
                height: 64rpx;
                font-size: 24rpx;
            }
        }

        /* 下划线模式 */
        &.bar {
            height: 88rpx;

            .bar-indicator {
                left: 4rpx;
                top: 80rpx;
                height: 6rpx;
                background: $uni-color-primary;
                border-radius: 3rpx;
            }

            .tabs-item-name {
                height: 64rpx;
                font-size: 28rpx;
            }
        }
    }
</style>
