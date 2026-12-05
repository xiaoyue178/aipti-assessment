# 你是团队里的哪种 AI 推动者？

本仓库支持两种部署：GitHub Pages 全静态版，以及原有 Cloudflare Workers 版。

## GitHub Pages：全部托管在 GitHub

GitHub Actions 自动构建、测试并发布网页。题库和原有计分模块一起发布到浏览器，不再请求服务端计分。原题目、分值、题数归一化、反差提醒、角色判定、并列与复合型展示、雷达值及结果编号均保留。**同一组答案及岗位，结果与原服务端版完全一致。**

静态版的计分源码可在浏览器中查看；适用于当前匿名自测。草稿仍只保存在当前标签页的 sessionStorage 中。

### 首次开启

1. 将本项目文件上传到 GitHub 仓库根目录，确保 `.github/workflows/pages.yml` 一并上传。Mac 访达按 `Command + Shift + .` 可显示隐藏的 `.github` 文件夹。
2. 打开仓库 **Settings → Pages**。
3. 在 **Build and deployment → Source** 选择 **GitHub Actions**。
4. 打开 **Actions → Deploy AIPTI to GitHub Pages → Run workflow**，选择 `main` 并运行。
5. 流程完成后，打开 Deploy 页给出的链接。当前仓库的预期地址为 https://xiaoyue178.github.io/aipti-assessment/ 。

以后向 `main` 提交修改会自动重新测试、发布。无需 Cloudflare、服务器、数据库、业务 API Key 或手动添加密钥。GitHub Pages 的网络可达性取决于访问地区和运营商。

### 本地检查

使用 Node.js 24。本项目无 npm 第三方依赖，不需要 npm install。

```sh
npm run build:pages
npm test
npm run check:pages
npm run dev:pages
```

浏览器打开 http://127.0.0.1:4174/aipti-assessment/ 。支持 GitHub 项目子目录，也支持独立域名根目录。

静态产物为 `dist/pages/`，由 Actions 的 `upload-pages-artifact` 和 `deploy-pages` 发布。

### 计分一致性的验证

`tests/pages.test.mjs` 将原 HTTP 接口与构建后的浏览器版本进行逐字段比较：1,041 组答案，各测试未确认与已确认两种状态，共 2,082 次对比；覆盖八种主角色、多维并列、全高、全零和随机答案。也验证无效提交、随机顺序和配置隔离。`engine/` 的三个模块从 `server/` 逐字节复制，不重写公式。

## Cloudflare Workers：保留原有构建

`npm run build`、`npm run dev` 和 `wrangler.jsonc` 保留原有 Worker 用法。Cloudflare 的构建命令仍是 `npm run build`，部署命令仍是 `npx wrangler deploy`。Pages 使用独立的 `npm run build:pages`，不会改变该构建产物。

## 文件位置

- `web/`：页面、样式、图片、图表库；`static-client.js` 仅用于 Pages 构建。
- `server/`：题库、计分、角色和原 HTTP 接口；两种部署共用计分模块。
- `scripts/build-pages.mjs`：构建静态版，调整资源路径和计算调用。
- `.github/workflows/pages.yml`：Pages 自动发布工作流。
- `tests/`：原测试与 Pages 对照测试。

岗位选择不影响分值。原 36 题没有增加额外取舍题，多项高分、完全并列沿用当前规则。页面维持现有八种动物、主题色与雷达分析。

`web/assets/echarts.min.js` 保留其原有 Apache ECharts 开源声明。
