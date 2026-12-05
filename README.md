# 你是团队里的哪种 AI 推动者？

AIPTI 在线测评成品：介绍首页、角色图鉴、36 道随机排序的情境题，以及八种动物角色、详细解读和雷达分析结果页。

## 网站如何运行

- `web/`：原生 HTML、CSS、JavaScript 页面和本地图片、图表库。
- `server/`：题库、计分规则与提交接口；得分由服务端计算。
- `scripts/build.mjs`：将页面资源与接口打包为 Cloudflare Worker。
- `tests/`：计分、输入校验和选项随机排序测试。
- `wrangler.jsonc`：Cloudflare Workers 部署配置。

GitHub 保存源码；Cloudflare Workers 运行网站和计分接口。此项目需要服务端接口，不能直接通过 GitHub Pages 完整运行。

## 一键连接 Cloudflare 部署

1. 登录 https://dash.cloudflare.com/ 。
2. 打开 **Workers & Pages**，点击 **Create application**。
3. 选择 GitHub 仓库导入入口（例如 **Import a repository / Connect GitHub**），授权访问本仓库。
4. 选择 `xiaoyue178/aipti-assessment`，使用 Workers 部署流程。
5. 核对设置：

| 设置 | 填写内容 |
| --- | --- |
| Worker 名称 | `aipti-assessment` |
| 生产分支 | `main` |
| 根目录 | 仓库根目录，保持默认 |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

6. 点击 **Deploy**。成功后打开 Cloudflare 提供的 `workers.dev` 地址。

不需要数据库、业务 API Key 或运行时环境变量。`.node-version` 已指定 Node.js 24。以后 GitHub 的 `main` 分支更新后，Cloudflare 会自动重新构建、部署。

## 本地运行和检查

安装 Node.js 24，然后在项目目录运行：

```sh
npm run dev
```

浏览器打开 http://127.0.0.1:4173 。本项目没有第三方 npm 依赖。

```sh
npm test
npm run build
npm run check
```

构建输出为 `dist/server/index.js`。构建产物由 Cloudflare 自动生成，不需要手动上传。

## 当前产品规则

- 题目和选项分别随机排序；显示的 A–E 仅代表展示位置，不改变原选项分值。
- 按各维度题数归一化，沿用当前计分与结果判定规则。
- 原 36 题未增加不计分的取舍题；多项高分及完全并列沿用现有结果展示。
- 草稿保存在浏览器当前标签页的 sessionStorage；无数据库、姓名或联系方式字段。

## 修改位置

界面样式位于 `web/assets/style.css`，页面交互位于 `web/assets/app.js`，题目位于 `server/questions.js`，计分和角色结果位于 `server/model.js` 与 `server/assessment.js`。修改后运行测试和构建再提交。

`web/assets/echarts.min.js` 保留其原有 Apache ECharts 开源声明。
