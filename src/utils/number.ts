/**
 * 数字格式化工具
 */

/**
 * 货币格式化（千分位逗号分隔）
 * @param n 待格式化数字
 * @param fixed 保留小数位数，0-3，不传则自动处理
 * @returns 格式化后的字符串，如 "1,234.56"
 */
export function currency(n: number, fixed = 0) {
    return (fixed ? n.toFixed(Math.min(fixed, 3)) : String(Math.ceil(n) !== n ? n.toFixed(2) : n)).replace(
        /\B(?=(?:\d{3})+(?=\D|$))/g,
        ','
    );
}
