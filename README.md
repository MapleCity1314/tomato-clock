# Tomato Clock

Tomato Clock 是一个基于 TanStack Start、React 19、Tailwind CSS 4 的前端项目基线。当前仓库已经补齐基础工程化能力，包括统一脚本、Vitest 测试配置、GitHub CI 和静态健康检查资源。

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

## 健康检查

项目提供 `/health.json` 静态资源，返回 JSON，例如：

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

- 主题切换组件行为测试
- 静态健康资源结构测试

## CI

GitHub Actions 工作流位于 `.github/workflows/ci.yml`，会在 push 和 pull request 时执行 `pnpm ci`。
