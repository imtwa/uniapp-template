/**
 * URL 解析工具
 *
 * 提供 URL 参数解析、短链参数提取等功能。
 */

/**
 * 解析 URL 查询字符串参数
 * @param url 带有参数的 URL
 * @returns 参数键值对对象
 */
export function parseUrlParameters(url: string): { params: Record<string, string> } {
    const params: Record<string, string> = {};
    const regex = /[?&]([^=#]+)=([^&#]*)/g;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(url))) {
        params[decodeURIComponent(match[1])] = decodeURIComponent(match[2]);
    }

    return { params };
}

/**
 * 解析 App 短链并提取参数
 * @param shortLink 短链地址，如 'myapp://action?key1=value1&key2=value2'
 * @returns 包含 action 和各参数的键值对对象
 *
 * @example
 * ```ts
 * extractParamsFromShortLink('myapp://jump?url=encodedUrl&foo=bar')
 * // => { action: 'jump', url: 'encodedUrl', foo: 'bar' }
 * ```
 */
export function extractParamsFromShortLink(shortLink: string): Record<string, string> {
    const params: Record<string, string> = {};

    const actionStartIndex = shortLink.indexOf('://') + 3;
    const actionEndIndex = shortLink.indexOf('?');
    if (actionStartIndex > -1 && actionEndIndex > -1) {
        params.action = shortLink.substring(actionStartIndex, actionEndIndex);
    }

    const queryString = shortLink.substring(actionEndIndex + 1);
    const queryParts = queryString.split('&');

    queryParts.forEach(part => {
        const [key, value] = part.split('=');
        if (key && value) {
            params[key] = decodeURIComponent(value);
        }
    });

    return params;
}
