# 汇报成稿

「汇报成稿」把研究生的实验记录整理成三页组会 PPT，依次呈现本周进展、结果与问题、下一步验证。用户可以逐条核对原文、修改内容、切换模板，再下载可编辑的 `.pptx`。

| 平台 | App name | Slug |
| --- | --- | --- |
| [Anna staging](https://staging.anna.partners) | 汇报成稿 | `brief-to-slides` |

## 在 Anna 里使用

1. 打开「汇报成稿」，粘贴实验记录，或用「填入示例」载入一份检索实验材料。
2. 点击「生成三页汇报」。选中一页，展开标题或要点下的「查看依据」，对照原始记录。
3. 在预览下方编辑文字。可以切换「潮汐蓝」或「莓果书页」，草稿内容会随之保留。
4. 点击「下载 PowerPoint」，用 PowerPoint 或 WPS 打开。导出的文字和表格可在幻灯片中编辑。

「体验示例草稿」直接打开一份固定草稿，可以试用引用核对、编辑、模板切换与导出，消耗 0 CU。「填入示例」只填充输入框，随后点击「生成三页汇报」才会调用 Anna 模型。

## 本地运行

使用 Node.js 22.12+，在仓库根目录运行以下命令。

```sh
npm ci
npm run dev
```

打开 Vite 在终端打印的地址，点击「体验示例草稿」。真实 AI 生成在 Anna 应用窗口中运行，本地示例可体验生成之后的完整操作。运行 `npm test` 可以检查三页排版和 PPTX 导出的回归用例。

## 构建与上传

使用 Anna CLI 将构建产物上传到开发者账号的 staging 草稿。

```sh
npm run build
anna-app validate --strict
anna-app login --host https://staging.anna.partners
anna-app apps push --account https://staging.anna.partners
```

构建产物位于 `bundle/`。在 [Anna 开发者后台](https://staging.anna.partners/developer) 的 **Versions** 中点击 **Install draft**，用聊天窗口打开草稿并测试。提交版本时使用 **Cut version → Submit for review**。

## 代码入口

| 文件 | 职责 |
| --- | --- |
| [src/App.vue](src/App.vue) | 实验记录输入、原文核对、草稿编辑和下载 |
| [src/anna.ts](src/anna.ts) | 组装提示词，通过 Anna SDK 调用一次模型 |
| [src/deck.ts](src/deck.ts) | 原文编号、草稿结构校验、示例数据与版面容量检查 |
| [src/slideLayout.ts](src/slideLayout.ts) | 计算网页预览与 PPTX 共用的版式 |
| [src/sampleDeck.ts](src/sampleDeck.ts) | 用 PptxGenJS 导出可编辑的 PPTX |

## 实现决策

- 生成时将材料按句或换行编号，一次调用 Anna Host LLM。模型返回固定三页 JSON。解析器校验页型顺序、标题、要点与来源编号，生成异常时保留输入和已有草稿。
- 引用始终从本次生成时保存的原始记录取回。编辑输入框不会改变旧草稿的依据。编号有效仅说明引用存在，语义是否忠实由用户核对。用户修改正文后，原引用仍可供复核。
- 潮汐蓝和莓果书页共享同一份草稿。进展页的大数字附有口径标签，结果页在两组数据具有相同指标列和单位时呈现对照表，定性观察以文字呈现。计划卡片可分别编辑行动标签和说明。网页预览与 PPTX 导出使用相同的版式坐标，文字、表格和色块在 PowerPoint 中均可编辑。
- 空材料不可提交。缺内容的页显示补充提示。超过容量的原文完整保留，导出前定位到需要精简的页。数字检查只提示阿拉伯数字或百分比与引用的字面差异。
- 平台管理认证和模型调用，前端不保存模型 API key。仅手动生成会触发请求；出现错误后由用户决定是否再次生成。

## 测试状态与限制

已在 Anna staging 真实生成过检索方案对比和移动机器人导航汇报，并确认导出的 PPTX 可以打开。本地回归测试用固定输出覆盖完整计数的原生表格和保留人工判断的定性结果页。生成成功且宿主返回额度用量时，草稿旁会显示本次 CU。

支持粘贴纯文本，每页最多三条要点。预览用于检查内容与布局，具体字体渲染由 PowerPoint 或 WPS 决定。草稿保存在当前页面，刷新或关闭后需要重新载入。
