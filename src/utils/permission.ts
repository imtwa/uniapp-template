/**
 * 权限管理工具
 *
 * 提供跨平台的权限检查、请求和授权引导功能。
 * 支持 Android 原生权限、iOS 授权设置以及 H5/小程序的适配。
 *
 * 纯工具模块，不含业务相关的提示文案——调用方需自行传入。
 */

import { getClientInfo } from './platform';

const clientInfo = getClientInfo();

/** Android 13 (API 33)+ 使用系统 Photo Picker，无需存储权限 */
const ANDROID_PHOTO_PICKER_MIN_SDK = 33;

function getAndroidSdkInt(): number {
    // #ifdef APP-PLUS
    if (clientInfo.android !== '1') {
        return 0;
    }
    try {
        // @ts-ignore
        const Build = plus.android.importClass('android.os.Build');
        return (Build.VERSION.SDK_INT as number) || 0;
    } catch {
        const major = Number.parseInt(String(clientInfo.osVersion || '').split('.')[0], 10);
        return Number.isFinite(major) && major >= 13 ? ANDROID_PHOTO_PICKER_MIN_SDK : 0;
    }
    // #endif
    // #ifndef APP-PLUS
    return 0;
    // #endif
}

/** 是否使用旧版存储权限（Android 12 及以下） */
export function usesLegacyAlbumStoragePermission(): boolean {
    return clientInfo.android === '1' && getAndroidSdkInt() < ANDROID_PHOTO_PICKER_MIN_SDK;
}

function isAlbumStoragePermission(key: Permission): boolean {
    return key === Permission.READ || key === Permission.WRITE;
}

/** 权限类型枚举 */
export enum Permission {
    WRITE = 'WRITE_EXTERNAL_STORAGE',
    READ = 'READ_EXTERNAL_STORAGE',
    ANDROID_CAMERA = 'CAMERA',
    CAMERA = 'scope.camera',
    PHONE_STATE = 'READ_PHONE_STATE',
    MIC = 'RECORD_AUDIO'
}

interface RequestPermissionResult {
    granted: string[];
    deniedPresent: string[];
    deniedAlways: string[];
}

enum PermissionCode {
    DENIED = 1684369017,
    UNDETERMINED = 1970168948,
    GRANTED = 1735550580
}

/**
 * 权限状态
 * -1: 未决定, 0: 已授权, 1: 已拒绝
 */
export type PermissionStatus = -1 | 0 | 1;

// #ifdef APP-PLUS
/**
 * 检查 iOS 麦克风权限状态
 */
export function checkIOSMicrophonePermission(): PermissionStatus {
    const avaudiosession = plus.ios.import('AVAudioSession');
    const avaudio = avaudiosession.sharedInstance();
    const permissionStatus = avaudio.recordPermission();
    plus.ios.deleteObject(avaudiosession);

    switch (permissionStatus) {
        case PermissionCode.DENIED:
            return 1;
        case PermissionCode.GRANTED:
            return 0;
        case PermissionCode.UNDETERMINED:
        default:
            return -1;
    }
}

/**
 * 请求 iOS 麦克风权限
 */
export async function requestIOSMicrophonePermission() {
    const avaudiosession = plus.ios.import('AVAudioSession');
    const avaudio = avaudiosession.sharedInstance();

    return new Promise(resolve => {
        avaudio.requestRecordPermission(() => {
            resolve(true);
        });
        plus.ios.deleteObject(avaudiosession);
    });
}
// #endif

/**
 * 检查权限是否已授权
 * @param key 权限类型
 * @param checkIOS 是否在 iOS 上也执行检查
 */
export async function check(key: Permission, checkIOS?: boolean) {
    return new Promise(resolve => {
        // #ifdef H5 || APP-HARMONY
        resolve(true);
        // #endif

        if (isAlbumStoragePermission(key) && !usesLegacyAlbumStoragePermission()) {
            return resolve(true);
        }

        if (clientInfo.ios) {
            if (checkIOS && key === Permission.MIC) {
                return resolve(checkIOSMicrophonePermission() === 0);
            }

            if (checkIOS && key === Permission.READ) {
                return resolve(uni.getAppAuthorizeSetting().albumAuthorized === 'authorized');
            }

            if (checkIOS && key === Permission.CAMERA) {
                return resolve(uni.getAppAuthorizeSetting().cameraAuthorized === 'authorized');
            }

            return resolve(true);
        }

        // #ifdef APP-PLUS
        // @ts-ignore
        plus.android.checkPermission(
            `android.permission.${key}`,
            (result: { checkResult: 0 | -1 }) => {
                console.log('check permission:', key, result);
                resolve(result.checkResult === 0);
            },
            () => resolve(false)
        );
        // #endif
    });
}

/**
 * 检查权限并返回详细状态
 * @param key 权限类型
 * @param checkIOS 是否在 iOS 上也执行检查
 * @param checkDenied 已拒绝时是否自动发起请求
 */
export async function checkValue(key: Permission, checkIOS = false, checkDenied = false): Promise<PermissionStatus> {
    return new Promise(resolve => {
        // #ifdef H5 || APP-HARMONY
        resolve(0);
        // #endif

        if (isAlbumStoragePermission(key) && !usesLegacyAlbumStoragePermission()) {
            return resolve(0);
        }

        if (clientInfo.ios) {
            if (checkIOS && key === Permission.MIC) {
                return resolve(checkIOSMicrophonePermission());
            }

            if (checkIOS && key === Permission.READ) {
                return resolve(
                    ['authorized', 'denied'].indexOf(uni.getAppAuthorizeSetting().albumAuthorized!) as PermissionStatus
                );
            }

            if (checkIOS && key === Permission.CAMERA) {
                return resolve(
                    ['authorized', 'denied'].indexOf(uni.getAppAuthorizeSetting().cameraAuthorized!) as PermissionStatus
                );
            }

            return resolve(0);
        }

        if (key === Permission.CAMERA) {
            key = Permission.ANDROID_CAMERA;
        }

        // #ifdef APP-PLUS
        // @ts-ignore
        plus.android.checkPermission(
            `android.permission.${key}`,
            async (result: { checkResult: PermissionStatus }) => {
                if (result.checkResult === -1 && checkDenied) {
                    const valuefromRequest = await requestValue(key);
                    resolve(valuefromRequest);
                } else {
                    resolve(result.checkResult);
                }
            },
            () => resolve(-1)
        );
        // #endif
    });
}

/**
 * 请求权限授权
 * @param key 权限类型
 */
export async function request(key: Permission): Promise<boolean> {
    return new Promise(resolve => {
        // #ifdef H5 || APP-HARMONY
        resolve(true);
        // #endif

        if (isAlbumStoragePermission(key) && !usesLegacyAlbumStoragePermission()) {
            return resolve(true);
        }

        if (clientInfo.platform !== 'android') {
            return resolve(true);
        }

        // #ifdef APP-PLUS
        plus.android.requestPermissions(
            [`android.permission.${key}`],
            (result: RequestPermissionResult) => {
                resolve(result.granted.length > 0);
            },
            () => resolve(false)
        );
        // #endif
    });
}

/**
 * 请求权限并返回详细状态
 * @param key 权限类型
 */
export async function requestValue(key: Permission): Promise<PermissionStatus> {
    return new Promise(resolve => {
        // #ifdef H5 || APP-HARMONY
        resolve(0);
        // #endif

        if (isAlbumStoragePermission(key) && !usesLegacyAlbumStoragePermission()) {
            return resolve(0);
        }

        if (clientInfo.platform !== 'android') {
            return resolve(0);
        }

        // #ifdef APP-PLUS
        plus.android.requestPermissions(
            [`android.permission.${key}`],
            (result: RequestPermissionResult) => {
                resolve(
                    result.granted.length > 0 ? 0 : result.deniedAlways.length || result.deniedPresent.length ? 1 : -1
                );
            },
            () => {
                resolve(-1);
            }
        );
        // #endif
    });
}

const opendConfirm: Record<string, number> = {};

/**
 * 通用的权限获取方法
 *
 * 先检查权限状态，已授权直接返回 true；
 * 未授权则根据平台显示提示（Android 华为/荣耀品牌使用 toast 提示，
 * 其他 Android 使用原生确认框），然后发起权限请求。
 *
 * @param key 权限类型
 * @param tips 提示文案（华为/荣耀 toast 及普通确认框内容）
 * @param title 确认框标题
 * @param showTips 是否显示提示，默认 true
 */
export async function getPermission(key: Permission, tips: string, title = '权限使用说明', showTips = true) {
    // #ifdef APP-HARMONY
    return true;
    // #endif

    if (isAlbumStoragePermission(key) && !usesLegacyAlbumStoragePermission()) {
        return true;
    }

    const hasPermission = await check(key);
    if (hasPermission) {
        delete opendConfirm[key];
        uni.hideToast();
        return hasPermission;
    }

    if (!hasPermission && showTips) {
        if (clientInfo.brand === 'huawei' || clientInfo.brand === 'honor') {
            opendConfirm[key] = (opendConfirm[key] | 0) + 1;
            uni.showToast({
                icon: 'none',
                title: tips,
                duration: 3000
            });

            if (opendConfirm[key] < 2) {
                setTimeout(() => getPermission(key, tips, title), 3000);
            } else {
                opendConfirm[key] = 0;
            }
        } else {
            plus.nativeUI.confirm(tips, () => {}, {
                title,
                verticalAlign: 'top',
                buttons: ['确定']
            });
        }

        if (key === Permission.MIC || key === Permission.READ || key === Permission.WRITE) {
            return await request(key);
        }
    }

    return false;
}
