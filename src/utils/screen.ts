/**
 * 全屏控制工具
 *
 * 提供 App 端的全屏进入/退出功能。
 * 仅在 APP-PLUS 平台有效，其他平台调用无副作用。
 */

const systemInfo = uni.getSystemInfoSync();
const platform = systemInfo.platform;

let storedVisibility = 0;

/**
 * 进入全屏模式
 * - Android: 隐藏系统导航栏
 * - iOS: 调用 plus.navigator.setFullscreen(true)
 */
export function enterFullScreen() {
    // #ifdef APP-PLUS
    if (platform === 'android') {
        const View = plus.android.importClass('android.view.View');
        plus.android.importClass('android.view.Window');

        const mainActivity = plus.android.runtimeMainActivity();
        const windowAndroid = mainActivity.getWindow();
        const decorView = windowAndroid.getDecorView();

        storedVisibility = decorView.getSystemUiVisibility();

        decorView.setSystemUiVisibility(storedVisibility | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION);
    } else {
        plus.navigator.setFullscreen(true);
    }
    // #endif
}

/**
 * 退出全屏模式，恢复屏幕状态
 */
export function exitFullScreen() {
    // #ifdef APP-PLUS
    if (platform === 'android') {
        plus.android.importClass('android.view.Window');

        const mainActivity = plus.android.runtimeMainActivity();
        const windowAndroid = mainActivity.getWindow();
        const decorView = windowAndroid.getDecorView();

        decorView.setSystemUiVisibility(storedVisibility);
    } else {
        plus.navigator.setFullscreen(false);
    }
    // #endif
}

/**
 * 设置全屏状态
 * @param isFullScreen 是否全屏，默认 true
 */
export function setFullScreen(isFullScreen = true) {
    return isFullScreen ? enterFullScreen() : exitFullScreen();
}
