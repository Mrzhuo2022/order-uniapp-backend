# 点餐小程序后台面板

基于 `uni-app` 的点餐后台管理面板前端模板，包含订单管理、桌码管理、运营概览和统计分析页面。

## 项目说明

- 前端框架基于 `uni-admin` 模板做定制整理
- 仓库只保留后台面板前端源码、公共模块、静态资源和前端依赖模块
- 已移除 `uniCloud-aliyun` 及 `uni_modules` 中的云函数/数据库目录，适合作为纯前端模板仓库
- 已补充源码清洁检查脚本，适合作为云端仓库基础模板

## 目录

- `pages/`：后台业务页面
- `windows/`：后台窗口布局
- `common/`：公共样式和工具
- `js_sdk/`：校验与通用前端逻辑
- `uni_modules/`：前端依赖组件与页面模块

## 本地检查

```bash
npm run check
```

该命令会检查后台前端源码中的调试输出、`TODO/FIXME` 和 `debugger` 残留。

## 开发说明

- 推荐使用 HBuilderX 打开项目
- `.gitignore` 已排除 `node_modules`、`unpackage`、`.hbuilderx`、`uniCloud-aliyun` 和 `uni_modules/*/uniCloud`
- 若需要真机或浏览器验证，请在 HBuilderX / 微信开发者工具中运行
