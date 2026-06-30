/**
 * 平台/设备信息工具
 *
 * 提供跨平台的设备信息获取功能，包括：
 * - 客户端信息（平台、品牌、版本等）
 * - 设备标识信息（IMEI、IDFA、OAID 等）
 * - Promise 化的原生 API 调用
 */

/** 客户端信息 */
export interface ClientInfo {
    ios?: '1';
    android?: '1';
    harmonyos?: '1';
    platform: string;
    brand: string;
    version: string;
    ver: number | string;
    channel?: string;
    host?: string;
    osVersion?: string;
    lang: string;
    tz: string;
}

let clientInfo: ClientInfo | undefined;

type CallbackFunction<T> = (options: { success: (res: T) => void; fail: () => void }) => void;

/**
 * 将 uni-app 回调风格的 API 转为 Promise
 */
export async function promisify<T extends AnyObject>(fn: CallbackFunction<T>, thisArg?: any) {
    return new Promise<T>(resolve => {
        fn.call(thisArg || plus.device, {
            success(res: T) {
                resolve(res);
            },
            fail() {
                resolve({} as T);
            }
        });
    });
}

/** 设备标识信息 */
export interface DeviceInfo {
    imei: string;
    idfa: string;
    oaid: string;
    anonymousId: string;
}

let deviceInfo: DeviceInfo | Partial<DeviceInfo> | undefined;

/**
 * 获取 IDFA（iOS 广告标识符）
 */
export async function getIdfa() {
    return promisify<{ imei: string; uuid: string; idfa: string }>(plus.device.getInfo);
}

/**
 * 获取 IDFV（iOS vendor 标识符）
 */
export function getIdfv() {
    try {
        const NSUUID = plus.ios.importClass('NSUUID');
        const UIDevice = plus.ios.importClass('UIDevice');
        const currentDevice = UIDevice.currentDevice();
        return currentDevice.identifierForVendor().UUIDString();
    } catch (e) {
        console.log(e);
    }

    return '';
}

/**
 * 获取设备标识信息（IMEI、IDFA、OAID 等）
 */
export async function getDeviceInfo() {
    if (!deviceInfo) {
        // #ifdef APP-PLUS
        const [{ imei = '', uuid = '', idfa = '' }, { oaid = '' }] = await Promise.all([
            promisify<{ imei: string; uuid: string; idfa: string }>(plus.device.getInfo),
            promisify<{ oaid: string }>(plus.device.getOAID)
        ]);

        deviceInfo = {
            imei: imei.trim(),
            idfa: idfa.trim(),
            oaid: oaid.trim(),
            anonymousId: uuid.trim()
        };
        // #endif

        // #ifndef APP-PLUS
        deviceInfo = {};
        // #endif
    }

    return deviceInfo;
}

/**
 * 获取客户端信息（平台、品牌、版本、语言、时区等）
 * 结果会被缓存，多次调用返回同一对象
 */
export function getClientInfo() {
    if (!clientInfo) {
        const deviceInfo = uni.getDeviceInfo();
        const appInfo = uni.getAppBaseInfo();

        const { appWgtVersion, appVersion, appVersionCode } = appInfo;
        const version = appWgtVersion || appVersion;
        let ver: number | string = appVersionCode;
        if (appWgtVersion) {
            ver = version
                .split('-')[0]
                .split('.')
                .map((n, i, vers) => Number.parseInt(n) * 100 ** (vers.length - i - 1))
                .reduce<number>((total, n) => total + n, 0)
                .toString();
        }

        let platform = deviceInfo.platform;
        // #ifdef MP
        platform = uni.getSystemInfoSync().osName;
        // #endif

        platform =
            platform === 'macos' ? 'ios' : ['ios', 'android', 'harmonyos'].includes(platform) ? platform : 'android';

        clientInfo = {
            brand: deviceInfo.deviceBrand || 'apple',
            platform,
            version,
            ver,
            osVersion: deviceInfo.osVersion,
            // #ifdef APP
            channel: ['ios', 'harmonyos'].includes(platform) ? platform : plus.runtime.channel,
            // #endif
            // #ifdef MP
            // @ts-ignore
            'host-app': appInfo.uniPlatform,
            // #endif
            [platform]: '1',
            tz: getDeviceTimezone()
        };
    }

    clientInfo.lang = uni.getLocale();

    return clientInfo!;
}

/**
 * 获取设备时区
 */
function getDeviceTimezone() {
    const offset = new Date().getTimezoneOffset();
    const timezoneHour = -(offset / 60);
    const sign = timezoneHour >= 0 ? '+' : '-';
    return `UTC${sign}${Math.abs(timezoneHour)}`;
}

export default getClientInfo;
