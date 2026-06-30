# uni-app CLI 项目模板

基于最新前端技术栈的 uni-app CLI 项目模板，通过命令行快速创建项目，无需依赖 HBuilderX，使用 VSCode / webstorm 即可开发。

## 技术栈

**uni-app 3 + Vue 3 + TypeScript + Vite 5 + UnoCSS + wot-design-uni + z-paging**

支持 H5、小程序（微信/字节/快手/支付宝/钉钉/百度等）和 App（Android/iOS/鸿蒙）多端开发与发布。

## 平台兼容性

| H5  | iOS | Android | 微信小程序 | 字节/抖音 | 快手 | 支付宝 | 钉钉 | 百度 | QQ  | 京东 | 鸿蒙 |
| --- | --- | ------- | ---------- | --------- | ---- | ------ | ---- | ---- | --- | ---- | ---- |
| Y   | Y   | Y       | Y          | Y         | Y    | Y      | Y    | Y    | Y   | Y    | Y    |

> 不同 UI 框架支持的平台有差异，详见各 UI 框架官网。

## 环境要求

| 依赖                       | 版本要求  |
| -------------------------- | --------- |
| Node.js                    | >= 20     |
| pnpm                       | >= 9      |
| Vue Official (VSCode 插件) | >= 2.1.10 |
| TypeScript                 | >= 5.0    |

## 快速开始

```bash
# 1. 通过 CLI 创建项目（交互式选择模板配置）
pnpm create unibest

# 2. 进入项目并安装依赖
cd <your-project-name>
pnpm i

# 3. 启动开发
pnpm dev          # H5 开发模式
pnpm dev:mp       # 微信小程序开发模式
pnpm dev:app      # App 开发模式
```

## 开发命令

### Web（H5）

```bash
pnpm dev:h5              # 启动开发服务器 -> http://localhost:9000
pnpm dev:h5:ssr          # SSR 模式
pnpm build:h5            # 生产构建
```

### 微信小程序

```bash
pnpm dev:mp              # 开发模式（自动打开微信开发者工具）
pnpm build:mp            # 生产构建 -> dist/build/mp-weixin
pnpm upload:mp           # 通过 CI 上传小程序代码
```

### App（Android / iOS / 鸿蒙）

```bash
pnpm dev:app              # 开发模式 -> 用 HBuilderX 导入 dist/dev/app 运行
pnpm dev:app-android      # Android 开发
pnpm dev:app-ios          # iOS 开发
pnpm build:app            # 生产构建 -> 用 HBuilderX 发行云打包
```

### 其他小程序平台

```bash
pnpm dev:mp-toutiao       # 字节/抖音小程序
pnpm dev:mp-kuaishou      # 快手小程序
pnpm dev:mp-alipay        # 支付宝小程序
pnpm dev:mp-baidu         # 百度小程序
pnpm dev:mp-qq            # QQ 小程序
pnpm dev:mp-jd            # 京东小程序
pnpm dev:mp-xhs           # 小红书小程序
pnpm dev:mp-lark          # 飞书小程序
```

## 核心特性

| 类别      | 方案                                    |
| --------- | --------------------------------------- |
| 框架      | uni-app 3 + Vue 3 + TypeScript          |
| 构建工具  | Vite 5                                  |
| CSS 引擎  | UnoCSS（原子化 CSS）                    |
| UI 组件库 | wot-design-uni                          |
| 分页组件  | z-paging                                |
| 状态管理  | Pinia + pinia-plugin-persistedstate     |
| 路由      | 约定式路由（vite-plugin-uni-pages）     |
| 布局      | 文件系统布局（vite-plugin-uni-layouts） |
| 请求库    | alova                                   |
| 国际化    | vue-i18n（可选）                        |
| 代码检查  | prettier + lint-staged + husky          |
| 提交规范  | commitlint（Conventional Commits）      |
| 测试      | vitest                                  |
| 包管理    | pnpm                                    |

### 内置能力

- **约定式路由** — `src/pages/` 目录自动生成路由，无需手写 `pages.json`
- **Layout 布局** — `src/layouts/` 文件系统布局，开箱即用
- **请求封装** — 基于 alova 的请求客户端，支持请求/响应拦截、token 刷新
- **登录拦截** — 路由守卫自动检查登录状态，未登录跳转登录页
- **Tabbar 导航** — 自定义底部 Tabbar，支持状态管理
- **状态管理** — Pinia store 持久化（token / user）
- **UnoCSS** — 原子化 CSS，按需生成，零运行时
- **i18n 国际化** — 可选开启，vue-i18n 开箱即用
- **自动导入** — 组件自动注册、hooks 自动导入、Vue/uni-app API 自动导入
- **TypeScript** — 完善的类型定义与代码提示
- **Prettier** — 代码自动格式化，统一风格

## 目录结构

```
src/
├── api/                # API 接口（按模块划分）
├── components/         # 公共组件（自动注册）
├── constants/          # 常量定义
├── hooks/              # 组合式函数（自动导入）
├── http/               # HTTP 请求封装（alova）
├── layouts/            # 布局组件（文件系统路由）
├── pages/              # 页面（约定式路由）
├── pages-demo/         # 示例分包页面
├── router/             # 路由拦截 & 权限控制
├── sections/           # 区块组件
├── service/            # 服务层
├── static/             # 静态资源
├── store/              # Pinia 状态管理
├── style/              # 全局样式
├── tabbar/             # 自定义底部导航栏
├── types/              # 类型声明（自动生成）
├── utils/              # 工具函数
├── uni_modules/        # uni 原生模块
├── App.vue             # 应用入口
└── main.ts             # 主入口文件
```

## 环境配置

环境变量文件位于 `env/` 目录：

| 文件               | 说明                   |
| ------------------ | ---------------------- |
| `.env`             | 通用环境变量           |
| `.env.development` | 开发环境               |
| `.env.production`  | 生产环境               |
| `.env.local`       | 本地覆盖（不提交 git） |

## License

[MIT](https://opensource.org/license/mit/)

Copyright (c) 2025 imtwa
