/**
 * Canvas 文字换行测量工具
 *
 * 预先测量并缓存每个字体+字号组合的字符宽度，实现精确的文本换行计算。
 * 适用于 uni-app 的 Canvas API。
 *
 * @example
 * ```ts
 * const ctx = uni.createCanvasContext('myCanvas')
 * const measurer = createTextMeasurer(ctx)
 * measurer.preMeasure(14, 'PingFang SC')
 * const lines = measurer.wrapText(longText, 14, 'PingFang SC', 300)
 * ```
 */

/** 大写字母 A-Z */
const UPPERCASE_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** 小写字母 a-z */
const LOWERCASE_LETTERS = 'abcdefghijklmnopqrstuvwxyz';

/** 数字 0-9 */
const DIGITS = '0123456789';

/** 常用标点符号 */
const PUNCTUATION = ' .,!?:;\'"-()[]{}/@#$%^&*+=<>~`|\\';

/**
 * 字符宽度缓存结构
 * Map<fontKey, Map<charCode, width>>
 */
type CharWidthCache = Map<number, number>;
type FontCache = Map<string, CharWidthCache>;

/** 全局字体缓存 */
const globalFontCache: FontCache = new Map();

/**
 * 生成字体的唯一标识符
 */
function getFontKey(fontSize: number, fontFamily: string): string {
    return `${fontSize}_${fontFamily}`;
}

/**
 * 判断字符是否为 CJK 字符（中日韩文字）
 */
function isCJK(char: string): boolean {
    const code = char.codePointAt(0)!;
    return (
        (code >= 0x4e00 && code <= 0x9fff) || // 中文
        (code >= 0x3040 && code <= 0x309f) || // 平假名
        (code >= 0x30a0 && code <= 0x30ff) || // 片假名
        (code >= 0xac00 && code <= 0xd7af) // 韩文
    );
}

/**
 * 测量单个字符的宽度（带缓存）
 */
function measureCharWidth(
    ctx: UniApp.CanvasContext,
    char: string,
    fontSize: number,
    fontFamily: string,
    cache: CharWidthCache
): number {
    const charCode = char.charCodeAt(0);

    if (cache.has(charCode)) {
        return cache.get(charCode)!;
    }

    ctx.font = `${fontSize}px ${fontFamily}`;
    const width = ctx.measureText(char).width;
    cache.set(charCode, width);
    return width;
}

/**
 * 预先测量并缓存指定字体+字号组合的常用字符宽度
 */
function preMeasureChars(ctx: UniApp.CanvasContext, fontSize: number, fontFamily: string): CharWidthCache {
    const fontKey = getFontKey(fontSize, fontFamily);

    if (globalFontCache.has(fontKey)) {
        return globalFontCache.get(fontKey)!;
    }

    const cache: CharWidthCache = new Map();
    ctx.font = `${fontSize}px ${fontFamily}`;

    for (const char of UPPERCASE_LETTERS) {
        cache.set(char.charCodeAt(0), ctx.measureText(char).width);
    }
    for (const char of LOWERCASE_LETTERS) {
        cache.set(char.charCodeAt(0), ctx.measureText(char).width);
    }
    for (const char of DIGITS) {
        cache.set(char.charCodeAt(0), ctx.measureText(char).width);
    }
    for (const char of PUNCTUATION) {
        cache.set(char.charCodeAt(0), ctx.measureText(char).width);
    }

    globalFontCache.set(fontKey, cache);
    return cache;
}

/**
 * 获取字符宽度（优先缓存，CJK 字符使用估算值）
 */
function getCharWidth(
    ctx: UniApp.CanvasContext,
    char: string,
    fontSize: number,
    fontFamily: string,
    cache: CharWidthCache
): number {
    const charCode = char.charCodeAt(0);

    if (cache.has(charCode)) {
        return cache.get(charCode)!;
    }

    if (isCJK(char)) {
        const mWidth = measureCharWidth(ctx, 'M', fontSize, fontFamily, cache);
        return mWidth * 1.1;
    }

    return measureCharWidth(ctx, char, fontSize, fontFamily, cache);
}

/**
 * 计算文本总宽度
 */
function measureTextWidth(
    text: string,
    ctx: UniApp.CanvasContext,
    fontSize: number,
    fontFamily: string,
    cache: CharWidthCache
): number {
    let width = 0;
    for (const char of text) {
        width += getCharWidth(ctx, char, fontSize, fontFamily, cache);
    }
    return width;
}

/**
 * 按字母换行
 */
function wrapTextByChar(
    text: string,
    ctx: UniApp.CanvasContext,
    fontSize: number,
    fontFamily: string,
    maxWidth: number,
    cache: CharWidthCache
): string[] {
    const lines: string[] = [];
    let currentLine = '';
    let currentWidth = 0;

    for (const char of text) {
        const charWidth = getCharWidth(ctx, char, fontSize, fontFamily, cache);

        if (currentWidth + charWidth > maxWidth && currentLine) {
            lines.push(currentLine);
            currentLine = char;
            currentWidth = charWidth;
        } else {
            currentLine += char;
            currentWidth += charWidth;
        }
    }

    if (currentLine) {
        lines.push(currentLine);
    }

    return lines;
}

/**
 * 按单词换行（优先单词边界，长单词按字符拆分）
 */
function wrapTextByWord(
    text: string,
    ctx: UniApp.CanvasContext,
    fontSize: number,
    fontFamily: string,
    maxWidth: number,
    cache: CharWidthCache
): string[] {
    const lines: string[] = [];
    let currentLine = '';
    let currentWidth = 0;

    function splitWordByChars(word: string, _wordWidth: number): void {
        let remainingWord = word;

        if (currentLine) {
            for (let i = 0; i < remainingWord.length; i++) {
                const char = remainingWord[i];
                const charWidth = getCharWidth(ctx, char, fontSize, fontFamily, cache);
                if (currentWidth + charWidth > maxWidth) {
                    lines.push(currentLine);
                    currentLine = '';
                    currentWidth = 0;
                    remainingWord = remainingWord.slice(i);
                    break;
                }
                currentLine += char;
                currentWidth += charWidth;
            }
        }

        for (const char of remainingWord) {
            const charWidth = getCharWidth(ctx, char, fontSize, fontFamily, cache);

            if (currentWidth + charWidth > maxWidth && currentLine) {
                lines.push(currentLine);
                currentLine = char;
                currentWidth = charWidth;
            } else {
                currentLine += char;
                currentWidth += charWidth;
            }
        }
    }

    const words = text.split(/(\s+)/);

    for (const word of words) {
        if (!word) continue;

        if (/^\s+$/.test(word)) {
            const spaceWidth = measureTextWidth(word, ctx, fontSize, fontFamily, cache);
            if (currentWidth + spaceWidth <= maxWidth) {
                currentLine += word;
                currentWidth += spaceWidth;
            }
            continue;
        }

        const wordWidth = measureTextWidth(word, ctx, fontSize, fontFamily, cache);

        if (currentWidth + wordWidth <= maxWidth) {
            currentLine += word;
            currentWidth += wordWidth;
            continue;
        }

        if (!currentLine) {
            if (wordWidth > maxWidth) {
                splitWordByChars(word, wordWidth);
            } else {
                currentLine = word;
                currentWidth = wordWidth;
            }
            continue;
        }

        if (wordWidth <= maxWidth) {
            lines.push(currentLine);
            currentLine = word;
            currentWidth = wordWidth;
        } else {
            lines.push(currentLine);
            currentLine = '';
            currentWidth = 0;
            splitWordByChars(word, wordWidth);
        }
    }

    if (currentLine) {
        lines.push(currentLine);
    }

    return lines;
}

/** 换行模式 */
export type WrapMode = 'char' | 'word';

/**
 * Canvas 文字换行测量类
 */
export class CanvasTextMeasurer {
    private ctx: UniApp.CanvasContext;
    private fontCache: Map<string, CharWidthCache> = new Map();

    constructor(ctx: UniApp.CanvasContext) {
        this.ctx = ctx;
    }

    /**
     * 预测量并缓存指定字体+字号的字符宽度
     */
    preMeasure(fontSize: number, fontFamily: string): void {
        const fontKey = getFontKey(fontSize, fontFamily);

        if (this.fontCache.has(fontKey)) {
            return;
        }

        const cache = preMeasureChars(this.ctx, fontSize, fontFamily);
        this.fontCache.set(fontKey, cache);
    }

    private getCache(fontSize: number, fontFamily: string): CharWidthCache {
        const fontKey = getFontKey(fontSize, fontFamily);

        if (this.fontCache.has(fontKey)) {
            return this.fontCache.get(fontKey)!;
        }

        if (globalFontCache.has(fontKey)) {
            const cache = globalFontCache.get(fontKey)!;
            this.fontCache.set(fontKey, cache);
            return cache;
        }

        const cache = preMeasureChars(this.ctx, fontSize, fontFamily);
        this.fontCache.set(fontKey, cache);
        return cache;
    }

    /**
     * 测量文本宽度
     */
    measureText(text: string, fontSize: number, fontFamily: string): number {
        const cache = this.getCache(fontSize, fontFamily);
        return measureTextWidth(text, this.ctx, fontSize, fontFamily, cache);
    }

    /**
     * 对文本进行换行计算
     * @param wrapMode 'char' 按字符换行, 'word' 优先按单词换行（默认）
     */
    wrapText(
        text: string,
        fontSize: number,
        fontFamily: string,
        maxWidth: number,
        wrapMode: WrapMode = 'word'
    ): string[] {
        const cache = this.getCache(fontSize, fontFamily);
        if (wrapMode === 'char') {
            return wrapTextByChar(text, this.ctx, fontSize, fontFamily, maxWidth, cache);
        }
        return wrapTextByWord(text, this.ctx, fontSize, fontFamily, maxWidth, cache);
    }

    /**
     * 批量换行计算
     */
    wrapTexts(
        texts: string[],
        fontSize: number,
        fontFamily: string,
        maxWidth: number,
        wrapMode: WrapMode = 'word'
    ): string[][] {
        const cache = this.getCache(fontSize, fontFamily);
        const wrapFn = wrapMode === 'char' ? wrapTextByChar : wrapTextByWord;
        return texts.map(text => wrapFn(text, this.ctx, fontSize, fontFamily, maxWidth, cache));
    }

    /**
     * 清除缓存
     */
    clearCache(fontSize?: number, fontFamily?: string): void {
        if (fontSize && fontFamily) {
            const fontKey = getFontKey(fontSize, fontFamily);
            this.fontCache.delete(fontKey);
            globalFontCache.delete(fontKey);
        } else {
            this.fontCache.clear();
            globalFontCache.clear();
        }
    }
}

/**
 * 创建 Canvas 文字测量器
 */
export function createTextMeasurer(ctx: UniApp.CanvasContext): CanvasTextMeasurer {
    return new CanvasTextMeasurer(ctx);
}
