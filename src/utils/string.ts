/**
 * 字符串与编码工具函数
 *
 * 提供 Base64 编解码、JWT 解析、昵称校验等功能。
 * 纯工具函数，不依赖任何业务逻辑。
 */

/**
 * Base64 编码
 */
export function base64Encode(str: string): string {
    return btoa(str);
}

/**
 * Base64 解码
 */
export function base64Decode(encoded: string): string {
    return atob(encoded);
}

/**
 * UTF-8 字节数组转字符串（兼容无 TextDecoder 的环境）
 */
export function utf8BytesToString(bytes: Uint8Array): string {
    if (typeof TextDecoder !== 'undefined') {
        return new TextDecoder('utf-8').decode(bytes);
    }

    let result = '';
    for (let i = 0; i < bytes.length; i++) {
        const byte1 = bytes[i];
        if (byte1 < 0x80) {
            result += String.fromCharCode(byte1);
            continue;
        }

        if ((byte1 & 0xe0) === 0xc0) {
            const byte2 = bytes[++i];
            result += String.fromCharCode(((byte1 & 0x1f) << 6) | (byte2 & 0x3f));
            continue;
        }

        if ((byte1 & 0xf0) === 0xe0) {
            const byte2 = bytes[++i];
            const byte3 = bytes[++i];
            result += String.fromCharCode(((byte1 & 0x0f) << 12) | ((byte2 & 0x3f) << 6) | (byte3 & 0x3f));
            continue;
        }

        const byte2 = bytes[++i];
        const byte3 = bytes[++i];
        const byte4 = bytes[++i];
        const codePoint = ((byte1 & 0x07) << 18) | ((byte2 & 0x3f) << 12) | ((byte3 & 0x3f) << 6) | (byte4 & 0x3f);
        const offset = codePoint - 0x10000;
        result += String.fromCharCode(0xd800 + (offset >> 10), 0xdc00 + (offset & 0x3ff));
    }

    return result;
}

/**
 * Base64（UTF-8编码）解码为原始字符串
 */
export function base64UTF8Decode(base64String: string) {
    const padding = base64String.length % 4 === 0 ? 0 : 4 - (base64String.length % 4);
    base64String += '='.repeat(padding);

    const binaryString = atob(base64String);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }

    return utf8BytesToString(bytes);
}

/** JWT Token 解析结果 */
export interface TokenData {
    UserId: string;
    userType: number;
    exp: number;
}

/**
 * 将 base64url 编码转换为标准 base64 编码
 */
function base64UrlToBase64(base64Url: string): string {
    let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padding = (4 - (base64.length % 4)) % 4;
    base64 += '='.repeat(padding);
    return base64;
}

/**
 * 解析 JWT Token
 * @param jwtToken JWT 格式的 token 字符串
 * @returns 解析后的 TokenData，无效或过期返回 null
 */
export function parseToken(jwtToken: string): TokenData | null {
    if (!jwtToken) {
        return null;
    }

    const dataString = jwtToken.split('.')[1];

    if (!dataString) {
        return null;
    }

    try {
        const json = JSON.parse(atob(base64UrlToBase64(dataString))) as TokenData;
        if (json.exp && json.exp * 1000 > Date.now()) {
            return json;
        }
    } catch (e) {
        console.log(e);
    }

    return null;
}

/**
 * URL-safe 的 Base64 编码
 */
export function encodeBase64(str: string) {
    return btoa(
        encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_match, p1) => {
            return String.fromCharCode(Number.parseInt(`0x${p1}`));
        })
    );
}

/**
 * URL-safe 的 Base64 解码
 */
export function decodeBase64(base64Str: string) {
    return decodeURIComponent(
        atob(base64Str)
            .split('')
            .map(c => {
                return `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`;
            })
            .join('')
    );
}

/** 字符串解析节点 */
export interface NumberStringNode {
    isNumber: boolean;
    value: string;
}

const NUMBER_NAN_PATTERN = /\D+|\d+/g;

/**
 * 将字符串解析为数字和非数字的片段数组
 * @example parseNumberInString('abc123def') => [{isNumber: false, value: 'abc'}, {isNumber: true, value: '123'}, ...]
 */
export function parseNumberInString(input: string): NumberStringNode[] {
    const matches = input.match(NUMBER_NAN_PATTERN);
    if (matches) {
        return matches.map(m => ({ isNumber: /\d+/.test(m), value: m }));
    }

    return [];
}

/** 最大昵称长度 */
export const MAX_NICKNAME_LENGTH = 16;

const NICK_NAME_PATTERN = new RegExp(`^[a-z·\\d .\\-]{3,${MAX_NICKNAME_LENGTH}}$`, 'i');

/**
 * 校验昵称格式
 * @param input 待校验的昵称
 * @returns 是否合法
 */
export function checkNickname(input?: string) {
    return NICK_NAME_PATTERN.test(input ?? '');
}
