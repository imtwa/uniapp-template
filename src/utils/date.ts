/**
 * 日期时间工具函数
 *
 * 提供通用的日期格式化、时间差计算、相对时间显示等功能。
 * 纯工具函数，不依赖任何业务逻辑。
 */

/**
 * 日期格式化
 * @param fmt 格式化模板，如 'YYYY-MM-DD hh:mm:ss'
 * @param date 日期对象
 */
export function dateFormat(fmt: string, date: Date) {
    if (!date) {
        return '';
    }
    let ret;
    const opt: Record<string, string> = {
        'Y+': date.getFullYear().toString(), // 年
        'M+': (date.getMonth() + 1).toString(), // 月
        'D+': date.getDate().toString(), // 日
        'h+': date.getHours().toString(), // 时
        'm+': date.getMinutes().toString(), // 分
        's+': date.getSeconds().toString() // 秒
    };
    for (const k in opt) {
        ret = new RegExp(`(${k})`).exec(fmt);
        if (ret) {
            fmt = fmt.replace(ret[1], ret[1].length === 1 ? opt[k] : opt[k].padStart(ret[1].length, '0'));
        }
    }
    return fmt;
}

/**
 * 比较两个日期的差值
 * @param target 被比较的时间
 * @param current 比较的时间，默认为当天
 * @param step 粒度，未配置时返回秒
 */
export function datediff(target: Date, current: Date = new Date(), step: '' | 'year' | 'month' | 'day' = '') {
    let offset = (current.valueOf() - target.valueOf()) / 1000;
    switch (step) {
        case 'year':
            offset = Math.floor(offset / 365 / 24 / 60 / 60);
            break;
        case 'month':
            offset = Math.floor(offset / 30 / 24 / 60 / 60);
            break;
        case 'day':
            offset = Math.floor(offset / 3600 / 24);
            break;
    }
    return offset;
}

/**
 * 格式化时长（秒 → HH:MM:SS）
 * @param duration 时长（秒）
 */
export function formatDuration(duration: number): string {
    if (typeof duration !== 'number' || !isFinite(duration) || duration < 0) {
        duration = 0;
    }

    const hours = Math.floor(duration / 3600);
    duration %= 3600;
    const minutes = Math.floor(duration / 60);
    const seconds = Math.floor(duration % 60);

    return [hours, minutes, seconds].map(n => (n < 10 ? '0' : '') + n).join(':');
}

/**
 * 格式化聊天时间（传统规则）
 *
 * 显示规则：
 * - 当天: Today + 12小时制时间
 * - 昨天: Yesterday + 时间
 * - 2-7天前: X days ago + 时间
 * - 今年: MMM D + 时间
 * - 非本年: MMM D, YYYY + 时间
 *
 * @returns [短格式, 完整格式]
 */
export function formatChatTime(chatTime: Date, now: Date = new Date()): [string, string] {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const formatTime12 = (date: Date): string => {
        const hours = date.getHours();
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;
        return `${displayHours}:${minutes} ${ampm}`;
    };

    const timeStr = formatTime12(chatTime);

    const nowYear = now.getFullYear();
    const nowMonth = now.getMonth();
    const nowDate = now.getDate();

    const timeYear = chatTime.getFullYear();
    const timeMonth = chatTime.getMonth();
    const timeDate = chatTime.getDate();

    const nowStart = new Date(nowYear, nowMonth, nowDate).getTime();
    const timeStart = new Date(timeYear, timeMonth, timeDate).getTime();
    const diffDays = Math.floor((nowStart - timeStart) / (1000 * 60 * 60 * 24));

    const fullTimeStr = `${monthNames[timeMonth]} ${timeDate}, ${timeYear} ${timeStr}`;

    if (diffDays === 0) {
        return [`Today ${timeStr}`, fullTimeStr];
    }
    if (diffDays === 1) {
        return [`Yesterday ${timeStr}`, fullTimeStr];
    }
    if (diffDays >= 2 && diffDays <= 7) {
        return [`${diffDays} days ago ${timeStr}`, fullTimeStr];
    }
    if (timeYear === nowYear) {
        return [`${monthNames[timeMonth]} ${timeDate} ${timeStr}`, fullTimeStr];
    }
    return [`${monthNames[timeMonth]} ${timeDate}, ${timeYear} ${timeStr}`, fullTimeStr];
}

/**
 * 格式化聊天时间（新版规则）
 *
 * 显示规则：
 * - < 1 分钟: Just now
 * - 1-59 分钟: Xm ago
 * - 1-23 小时: Xh ago
 * - 昨天: Yesterday
 * - 2-6 天前: Xd ago
 * - 7 天及以上（今年）: MMM D
 * - 非本年度: MMM D, YYYY
 *
 * @returns [短格式, 完整格式]
 */
export function formatChatTimeNew(chatTime: Date, now: Date = new Date()): [string, string] {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const formatTime12 = (date: Date): string => {
        const hours = date.getHours();
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;
        return `${displayHours}:${minutes} ${ampm}`;
    };

    const timeStr = formatTime12(chatTime);

    const diffMs = now.getTime() - chatTime.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);

    const nowYear = now.getFullYear();
    const nowMonth = now.getMonth();
    const nowDate = now.getDate();

    const timeYear = chatTime.getFullYear();
    const timeMonth = chatTime.getMonth();
    const timeDate = chatTime.getDate();

    const nowStart = new Date(nowYear, nowMonth, nowDate).getTime();
    const timeStart = new Date(timeYear, timeMonth, timeDate).getTime();
    const diffDays = Math.floor((nowStart - timeStart) / (1000 * 60 * 60 * 24));

    const fullTimeStr = `${monthNames[timeMonth]} ${timeDate}, ${timeYear} ${timeStr}`;

    if (diffMinutes < 1) {
        return ['Just now', fullTimeStr];
    }
    if (diffMinutes < 60) {
        return [`${diffMinutes}m ago`, fullTimeStr];
    }
    if (diffHours < 24) {
        return [`${diffHours}h ago`, fullTimeStr];
    }
    if (diffDays === 1) {
        return ['Yesterday', fullTimeStr];
    }
    if (diffDays >= 2 && diffDays <= 6) {
        return [`${diffDays}d ago`, fullTimeStr];
    }
    if (timeYear === nowYear) {
        return [`${monthNames[timeMonth]} ${timeDate}`, fullTimeStr];
    }
    return [`${monthNames[timeMonth]} ${timeDate}, ${timeYear}`, fullTimeStr];
}

/**
 * 格式化发布时间为相对时间（中文）
 *
 * 显示规则：
 * - 0-59秒：刚刚
 * - 1-59分钟：x分钟前
 * - 1-23小时：x小时前
 * - 昨天：昨天
 * - 2-29天：x天前
 * - 30天-12个月：x月前
 * - 12个月及以上：yyyy-mm-dd
 */
export function formatPublishTime(timeStr: string): string {
    if (!timeStr) return '';

    const now = new Date();
    const targetDate = new Date(timeStr);

    if (isNaN(targetDate.getTime())) return '';

    const diffMs = now.getTime() - targetDate.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);

    const nowYear = now.getFullYear();
    const nowMonth = now.getMonth();
    const nowDate = now.getDate();

    const timeYear = targetDate.getFullYear();
    const timeMonth = targetDate.getMonth();
    const timeDate = targetDate.getDate();

    const nowStart = new Date(nowYear, nowMonth, nowDate).getTime();
    const timeStart = new Date(timeYear, timeMonth, timeDate).getTime();
    const diffDays = Math.floor((nowStart - timeStart) / (1000 * 60 * 60 * 24));

    if (diffSeconds < 60) {
        return '刚刚';
    }
    if (diffMinutes < 60) {
        return `${diffMinutes}分钟前`;
    }
    if (diffHours < 24) {
        return `${diffHours}小时前`;
    }
    if (diffDays === 1) {
        return '昨天';
    }
    if (diffDays >= 2 && diffDays < 30) {
        return `${diffDays}天前`;
    }
    if (diffDays >= 30 && diffDays < 365) {
        const diffMonths = Math.floor(diffDays / 30);
        return `${diffMonths}月前`;
    }

    const year = targetDate.getFullYear();
    const month = (targetDate.getMonth() + 1).toString().padStart(2, '0');
    const day = targetDate.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * 时间差类型枚举（位掩码）
 */
export enum TimeDiffType {
    YEAR = 1,
    MONTH = 2,
    DAY = 4,
    HOUR = 8,
    MINUTE = 16,
    SECOND = 32
}

/**
 * 格式化时间为12小时制
 * @param timeStr 时间字符串，格式如 "09:00" 或 "14:30"
 * @returns 格式化后的时间字符串，如 "9:00 AM" 或 "2:30 PM"
 */
export function formatTime12Hour(timeStr: string): string {
    if (!timeStr) return '';

    const [hours, minutes] = timeStr.split(':').map(Number);
    if (isNaN(hours) || isNaN(minutes)) return '';

    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes.toString().padStart(2, '0');

    return `${displayHours}:${displayMinutes} ${ampm}`;
}

/**
 * 格式化通知时间
 * @param time UTC 时间戳（毫秒）或时间字符串
 * @returns [短格式, 完整格式]
 * - 短格式: "Mar 19"（月日）
 * - 完整格式: "Mar 19 . 2026"（月日 . 年份）
 */
export function formatNotificationTime(time: number | string): [string, string] {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const date = typeof time === 'string' ? new Date(time) : new Date(time);
    const month = monthNames[date.getMonth()];
    const day = date.getDate();
    const year = date.getFullYear();

    return [`${month} ${day}`, `${month} ${day} . ${year}`];
}

/**
 * 获取设备时区
 * @returns 时区字符串，如 "UTC+8"
 */
export function getDeviceTimezone() {
    const offset = new Date().getTimezoneOffset();
    const timezoneHour = -(offset / 60);
    const sign = timezoneHour >= 0 ? '+' : '-';
    return `UTC${sign}${Math.abs(timezoneHour)}`;
}
