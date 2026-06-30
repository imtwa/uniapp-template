<template>
    <view class="app-icon" :class="`app-icon-${type}`" :style="iconStyle" @click="handleClick" />
</template>

<script lang="ts" setup>
    import { computed } from 'vue';

    /** 图标类型 —— 覆盖常用 UI 图标，可按需扩充 */
    export type IconType =
        | 'chevron-down'
        | 'chevron-left'
        | 'chevron-right'
        | 'chevron-up'
        | 'close'
        | 'delete'
        | 'edit'
        | 'external-link'
        | 'eye'
        | 'eye-off'
        | 'options-horizontal'
        | 'search'
        | 'settings'
        | 'swap'
        | 'undo'
        | 'check'
        | 'arrow-up'
        | 'arrow-down'
        | 'arrow-left'
        | 'arrow-right'
        | 'list'
        | 'moon'
        | 'sun'
        | 'sunrise'
        | 'trash'
        | 'refresh'
        | 'show'
        | 'hide'
        | 'info'
        | 'warning'
        | 'star'
        | 'gift'
        | 'call-up'
        | 'call-end'
        | 'brush'
        | 'volume'
        | 'pip';

    interface Props {
        /** 图标类型 */
        type: IconType;
        /** 图标大小（rpx），默认 40 */
        size?: number;
        /** 图标颜色 */
        color?: string;
    }

    const props = withDefaults(defineProps<Props>(), {});

    const emit = defineEmits<{
        click: [];
    }>();

    const iconStyle = computed(() => {
        const parts: string[] = [];
        if (props.size) parts.push(`font-size: ${props.size}rpx`);
        if (props.color) parts.push(`color: ${props.color}`);
        return parts.join(';');
    });

    function handleClick() {
        emit('click');
    }
</script>

<style lang="scss" scoped>
    @font-face {
        font-family: 'AppIconFont';
        src: url('@/static/font/iconfont.ttf?t=260416') format('truetype');
        font-weight: normal;
        font-style: normal;
    }

    .app-icon {
        font-family: 'AppIconFont' !important;
        font-size: 40rpx;
        font-style: normal;
        font-weight: 400 !important;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        color: #aeb6c9;
    }

    /* ========== 图标 Unicode 映射 ========== */

    /* close / wrong */
    .app-icon-close::before,
    .app-icon-wrong::before {
        content: '\e668';
    }

    /* search */
    .app-icon-search::before {
        content: '\e67d';
    }

    /* arrow-* */
    .app-icon-arrow-up::before,
    .app-icon-arrow-down::before,
    .app-icon-arrow-left::before,
    .app-icon-arrow-right::before {
        content: '\e773';
    }
    .app-icon-arrow-down {
        transform: rotate(180deg);
    }
    .app-icon-arrow-left {
        transform: rotate(-90deg);
    }
    .app-icon-arrow-right {
        transform: rotate(90deg);
    }

    /* swap / exchange */
    .app-icon-swap::before {
        content: '\e774';
    }

    /* settings */
    .app-icon-settings::before {
        content: '\e77c';
    }

    /* check / correct / success */
    .app-icon-check::before {
        content: '\e78b';
    }

    /* chevron-* */
    .app-icon-chevron-down::before,
    .app-icon-chevron-up::before,
    .app-icon-chevron-left::before,
    .app-icon-chevron-right::before {
        content: '\e78c';
    }
    .app-icon-chevron-up {
        transform: rotate(180deg);
    }
    .app-icon-chevron-left {
        transform: rotate(90deg);
    }
    .app-icon-chevron-right {
        transform: rotate(-90deg);
    }

    /* external-link */
    .app-icon-external-link::before {
        content: '\e78d';
    }

    /* options-horizontal / ellipsis */
    .app-icon-options-horizontal::before {
        content: '\e7a3';
    }

    /* eye-off / hide */
    .app-icon-eye-off::before,
    .app-icon-hide::before {
        content: '\e7a4';
    }

    /* eye / show */
    .app-icon-eye::before,
    .app-icon-show::before {
        content: '\e7a5';
    }

    /* list */
    .app-icon-list::before {
        content: '\e7d5';
    }

    /* moon */
    .app-icon-moon::before {
        content: '\e7f3';
    }

    /* edit */
    .app-icon-edit::before {
        content: '\e804';
    }

    /* sun */
    .app-icon-sun::before {
        content: '\e823';
    }

    /* sunrise */
    .app-icon-sunrise::before {
        content: '\e824';
    }

    /* delete / trash */
    .app-icon-delete::before,
    .app-icon-trash::before {
        content: '\e828';
    }

    /* refresh / undo */
    .app-icon-refresh::before,
    .app-icon-undo::before {
        content: '\e82f';
    }

    /* info / warning */
    .app-icon-info::before,
    .app-icon-warning::before {
        content: '\e7c5';
    }
    .app-icon-warning {
        transform: rotate(180deg);
    }

    /* star */
    .app-icon-star::before {
        content: '\e78e';
    }

    /* gift */
    .app-icon-gift::before {
        content: '\e707';
    }

    /* call-end */
    .app-icon-call-end::before {
        content: '\e98d';
    }

    /* call-up */
    .app-icon-call-up::before {
        content: '\e633';
    }
    .app-icon-call-up {
        transform: rotateY(180deg);
    }

    /* brush */
    .app-icon-brush::before {
        content: '\e781';
    }

    /* volume */
    .app-icon-volume::before {
        content: '\e740';
    }

    /* pip */
    .app-icon-pip::before {
        content: '\e82d';
    }
</style>
