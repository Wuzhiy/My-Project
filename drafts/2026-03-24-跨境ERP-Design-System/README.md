# 跨境 ERP Design System

> 当前状态：`v0` 主规范 + `v0.2` 演进草案 + 可运行系统 Demo / 业务案例  
> 目标：把规范文档、共享资产、系统级示例、业务案例拆成长期可维护的结构

## 1. 目录地图

| 目录 | 作用 | 主要内容 |
| --- | --- | --- |
| `docs/guides` | 使用入口 | [快速开始](./docs/guides/快速开始.md)、[前端接入指南](./docs/guides/前端接入指南.md)、[页面开发检查清单](./docs/guides/页面开发检查清单.md) |
| `docs/specs/core` | `v0` 主规范 | [Design System v0](./docs/specs/core/Design%20System%20v0.md)、[核心组件规范 v0](./docs/specs/core/核心组件规范%20v0.md)、[页面模式模板 v0](./docs/specs/core/页面模式模板%20v0.md)、[状态字典 v0](./docs/specs/core/状态字典%20v0.md) |
| `docs/specs/extended` | `v0.2` 扩展草案 | [系统级能力规范 v0.2](./docs/specs/extended/系统级能力规范%20v0.2.md)、[列表工作台规范 v0.2](./docs/specs/extended/列表工作台规范%20v0.2.md)、[异常与反馈规范 v0.2](./docs/specs/extended/异常与反馈规范%20v0.2.md)、[v0.2 演进建议](./docs/specs/extended/v0.2%20演进建议.md) |
| `docs/research` | 参考分析 | [参考样本拆解](./docs/research/参考样本拆解.md)、[参考项目借鉴清单](./docs/research/参考项目借鉴清单.md) |
| `assets` | 可复用实现资产 | [design-tokens.json](./assets/tokens/design-tokens.json)、[ui-foundation.css](./assets/styles/ui-foundation.css)、[list-page-config-runtime.js](./assets/scripts/list-page-config-runtime.js)、[list-page-config-template.html](./assets/templates/list-page-config-template.html) |
| `examples/system` | 系统级 Demo | [design-system.html](./examples/system/design-system.html)、[erp-shell.html](./examples/system/erp-shell.html)、[index.html](./examples/system/index.html) |
| `cases` | 业务案例 | 采购计划、库存查询、采购工作台、调拨单案例；每个案例内部固定为 `docs/` + `preview/` |

## 2. 推荐阅读路径

如果你是产品/PM：

1. [Design System v0](./docs/specs/core/Design%20System%20v0.md)
2. [页面模式模板 v0](./docs/specs/core/页面模式模板%20v0.md)
3. [状态字典 v0](./docs/specs/core/状态字典%20v0.md)
4. [v0.2 演进建议](./docs/specs/extended/v0.2%20演进建议.md)
5. 按需查看具体业务案例文档，例如 [采购计划单新增页 PRD](./cases/purchase-plan/docs/采购计划单新增页%20PRD.md) 和 [调拨单列表页 PRD](./cases/transfer-order/docs/调拨单列表页%20PRD.md)

如果你是前端：

1. [快速开始](./docs/guides/快速开始.md)
2. [前端接入指南](./docs/guides/前端接入指南.md)
3. 共享资产：`assets/tokens`、`assets/styles`、`assets/scripts`、`assets/templates`
4. 主规范：`docs/specs/core`
5. 扩展规范：`docs/specs/extended`
6. 系统演示入口：[examples/system/design-system.html](./examples/system/design-system.html) 和 [examples/system/erp-shell.html](./examples/system/erp-shell.html)

## 3. 稳定入口

- 系统设计预览：[examples/system/design-system.html](./examples/system/design-system.html)
- ERP 壳层预览：[examples/system/erp-shell.html?view=purchasePlan](./examples/system/erp-shell.html?view=purchasePlan)
- 首页工作台预览：[examples/system/index.html](./examples/system/index.html)
- 采购计划案例：
  - 文档：[cases/purchase-plan/docs/采购计划单新增页 PRD.md](./cases/purchase-plan/docs/采购计划单新增页%20PRD.md)
  - 预览：[cases/purchase-plan/preview/purchase-plan.html](./cases/purchase-plan/preview/purchase-plan.html)
- 库存案例：
  - 预览：[cases/inventory/preview/current-inventory.html](./cases/inventory/preview/current-inventory.html)
- 采购工作台案例：
  - 预览：[cases/purchase-workbench/preview/purchase.html](./cases/purchase-workbench/preview/purchase.html)
- 调拨单案例：
  - 文档：[cases/transfer-order/docs/调拨单列表页 PRD.md](./cases/transfer-order/docs/调拨单列表页%20PRD.md)
  - 任务拆解：[cases/transfer-order/docs/调拨单列表页-研发任务拆解清单.md](./cases/transfer-order/docs/调拨单列表页-研发任务拆解清单.md)
  - 预览：[cases/transfer-order/preview/transfer-order.html](./cases/transfer-order/preview/transfer-order.html)

## 4. 当前结构

```text
README.md
docs/
  guides/
  specs/core/
  specs/extended/
  research/
assets/
  tokens/
  styles/
  scripts/
  templates/
examples/
  system/
cases/
  purchase-plan/
  inventory/
  purchase-workbench/
  transfer-order/
```

## 5. 维护约定

- `docs` 只放文档，不放实现资产。
- `assets` 只放共享资产，不放业务案例页面。
- `examples/system` 只放系统级或总览型 Demo。
- `cases` 按业务案例收纳，案例内部统一使用 `docs/` 和 `preview/` 两层结构。
- 新增页面时，优先先补到对应案例目录；只有系统级能力页才放进 `examples/system`。
