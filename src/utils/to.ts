/**
 * 导航单例工具
 *
 * 基于 uni-app 导航 API 的封装，内置防快速双击锁，
 * 避免用户快速点击时重复跳转同一页面。
 *
 * @example
 * ```ts
 * import { useUni } from '@/utils/to'
 * useUni.navigateTo({ url: '/pages/detail/detail' })
 * useUni.switchTab({ url: '/pages/index/index' })
 * ```
 */

type AnyFunction = (...args: any[]) => void;

const before = <T extends AnyFunction, P extends AnyFunction>(beforeFn: T, after?: P) => {
    if (after) {
        return (...args: any[]) => {
            beforeFn(...args);
            after(...args);
        };
    }
    return beforeFn;
};

class ToClass {
    private static instance: ToClass;
    lock = false;

    private constructor() {
        this.lock = false;
        this.unLock = this.unLock.bind(this);
    }

    /** 获取单例实例 */
    static getInstance(): ToClass {
        if (!ToClass.instance) {
            ToClass.instance = new ToClass();
        }
        return ToClass.instance;
    }

    private unLock() {
        this.lock = false;
    }

    /** 执行导航操作并加锁，防止快速双击 */
    private navigateAndLock<T extends AnyFunction>(func: T, options: Parameters<T>[0]): void {
        if (this.lock) {
            return;
        }

        this.lock = true;
        options.success = before(this.unLock, options.success);
        func(options);
    }

    /** 返回到历史页面 */
    navigateBack(options: UniApp.NavigateBackOptions): void {
        this.navigateAndLock(uni.navigateBack, options);
    }

    /** 保留当前页面，跳转到应用内的某个页面 */
    navigateTo(options: UniApp.NavigateToOptions): void {
        this.navigateAndLock(uni.navigateTo, options);
    }

    /** 关闭当前页面，跳转到应用内的某个页面（不可跳转 tabbar 页面） */
    redirectTo(options: UniApp.RedirectToOptions): void {
        this.navigateAndLock(uni.redirectTo, options);
    }

    /** 关闭所有页面，打开应用内的某个页面 */
    reLaunch(options: UniApp.ReLaunchOptions): void {
        this.navigateAndLock(uni.reLaunch, options);
    }

    /** 跳转到 tabBar 页面，并关闭其他所有非 tabBar 页面 */
    switchTab(options: UniApp.SwitchTabOptions): void {
        this.navigateAndLock(uni.switchTab, options);
    }
}

/** 导航单例实例 */
export const useUni = ToClass.getInstance();
