/**
 * Polyfills / 语法糖
 *
 * 提供低版本环境下缺失的数组方法。
 */

/**
 * 从数组末尾向前查找符合条件的元素的索引
 */
export function findLastIndex<T>(list: T[], predicate: (item: T, thisArg?: T[]) => boolean) {
    for (let i = list.length - 1; i >= 0; i--) {
        if (predicate(list[i], list)) {
            return i;
        }
    }

    return -1;
}

/**
 * 从数组末尾向前查找符合条件的元素
 */
export function findLast<T>(list: T[], predicate: (item: T, thisArg?: T[]) => boolean) {
    for (let i = list.length - 1; i >= 0; i--) {
        if (predicate(list[i], list)) {
            return list[i];
        }
    }

    return null;
}
