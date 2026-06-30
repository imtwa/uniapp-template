/**
 * 性别常量
 *
 * 示例：展示如何在 constants 目录中组织枚举/映射表及其辅助函数。
 * 应用到具体项目时，按需替换为实际业务常量。
 */

const GENDER_MAPPING: Record<number, string> = {
    0: '未知',
    1: '男',
    2: '女'
};

/**
 * 根据性别值获取标签
 */
export function getGenderLabel(gender: number) {
    return GENDER_MAPPING[gender] || '未知';
}

/**
 * 获取性别的选项列表（用于选择器、筛选等）
 */
export function getGenderOptions() {
    return Object.entries(GENDER_MAPPING).map(([key, value]) => ({
        value: Number(key),
        label: value
    }));
}
