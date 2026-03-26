# Tomato Clock

Tomato Clock 是一个基于 TanStack Start、React 19、Tailwind CSS 4 的移动端番茄钟页面原型。当前版本已经从通用 starter 改造成手机端沉浸式界面，包含番茄钟设定弹层、收藏番茄画廊、时钟指针联动和基础工程化校验。

## 当前功能

- 移动端场景页与桌面端提示页
- 初始番茄钟设定弹层，可输入分钟和秒数
- 墙上时钟指针随设定时长联动
- 收藏番茄画廊，支持分页查看和开发者模式显隐
- `/health.json` 静态健康检查资源
- Vitest + ESLint + TypeScript + 构建验证链路

## 快速开始

```bash
pnpm install
pnpm dev
```

默认开发地址是 `http://localhost:3000`。

## 可用脚本

```bash
pnpm dev
pnpm build
pnpm preview
pnpm lint
pnpm typecheck
pnpm test
pnpm validate
pnpm healthcheck
pnpm ci
```

- `pnpm validate`：执行格式检查、ESLint、TypeScript、Vitest 和生产构建。
- `pnpm healthcheck`：启动预览服务并探测 `/health.json` 静态资源。
- `pnpm ci`：执行完整本地 CI 流程。

## 项目结构

- `src/routes/index.tsx`：移动端主界面、弹层交互与画廊逻辑
- `src/styles.css`：整体视觉、布局和动效样式
- `src/config/tomato-collection-registry.ts`：特殊番茄图鉴与解锁规则数据
- `src/test/home-route.test.tsx`：首页核心交互测试
- `src/test/tomato-collection-registry.test.ts`：番茄图鉴数据结构测试

## 健康检查

项目提供 `/health.json` 静态资源，返回内容例如：

```json
{
  "status": "ok",
  "service": "tomato-clock",
  "runtime": "static-frontend",
  "uiDecoupledFromServer": true
}
```

这个静态资源可以直接给 CDN、前端托管平台或外部监控使用，不要求单独的服务端路由能力。

## 测试

Vitest 使用 `jsdom` 环境，测试初始化位于 `src/test/setup.ts`。当前仓库已经包含：

- 首页核心交互测试
- 番茄收藏图鉴数据测试
- 静态健康资源结构测试

## CI

GitHub Actions 工作流位于 `.github/workflows/ci.yml`，会在 push 和 pull request 时执行 `pnpm ci`。
