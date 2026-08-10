# 项目日志

## 记录约定

- 每条记录使用 `## YYYY-MM-DD HH:mm:ss` 作为标题。
- 每次需求变化、项目约束变化、卡点、决策都追加新条目。
- 历史条目只追加，不修改、不删除。
- 当前项目文件夹：`D:\Users\Desktop\jd4a`。

---

## 2026-08-05 15:40:54 +08:00

### 背景

- 目标：做一个基于 `lark-cli`、在飞书使用的 npm 包，用于 JD 数坊自动圈选人群包和取数。
- 参照项目：`D:\Users\Desktop\自动化圈包-DMP 3`。
- 已确认：参照项目架构合理，但当前不需要像 DMP 一样复杂。
- 当前 `jd4a` 目录初始为空。

### 需求变化/决策

- 保留参照项目的分层思路：CLI 包、飞书交互层、JD 数坊适配层。
- 实现范围要精简，避免引入 DMP 的标签目录、自然语言复杂解析、竞争态势、复杂卡片工作流。
- 当前进入“项目约束”定义阶段，暂不开始开发。

### 待确认约束

- JD 数坊接入方式：官方开放 API，还是连接已登录 Chrome CDP。
- 飞书交互：纯文本，还是需要卡片/按钮。
- 触发方式：手动触发，还是定时/自动触发。
- 运行环境：Windows、macOS/Linux、Node 版本、Chrome 要求。
- 打包发布：内部 npm 包，还是发布到公共 npm。
- 包名、命令名是否已有要求。
- 安全与数据：账号/token 保存方式、结果文件目录、飞书可用范围。

### 卡点/阻塞

- 暂无代码开发阻塞。
- 需要先补齐上述项目约束，再确定最终架构和开发范围。

---

## 2026-08-05 15:42:12 +08:00

### 需求变化/新增信息

- 用户提供项目取数网站：`https://4a.jd.com/datamill/common/noticeOuter.html`
- 这属于 JD 4A 数据平台/数坊体系，当前先作为取数入口记录下来。

### 已确认约束

- 取数目标网站：`https://4a.jd.com/datamill/common/noticeOuter.html`

### 待确认约束

- 该网站具体取数页面、操作路径、接口或导出方式。
- 圈选人群包是否也在该网站完成，还是另有一个圈选入口。
- 登录方式：账号密码、扫码、SSO，还是 Chrome 已登录态。
- 是否提供官方 API 文档或接口抓包资料。
- 取数结果格式：页面表格、Excel、CSV，还是接口 JSON。

### 卡点/阻塞

- 暂无代码开发阻塞。
- 需要确认取数网站上的具体功能入口和登录方式。

---

## 2026-08-05 15:55:34 +08:00

### 需求变化/新增信息

- 用户已登录 4A 数坊，Chrome CDP 端口 9222 可用。
- 当前打开的“人群创建”页面：`https://4a.jd.com/easyqr/audienceManagement/newAudienceSelectionInner/index.html`
- 页面结构：标签选择、逻辑组合区域、人群计算、生成人群、私域标签共享。
- 页面内容疑似渲染在 shadow DOM 中，普通 DOM 查询看不到，CDP DOM 协议可定位按钮。

### 已确认约束/事实

- 取数网站：`https://4a.jd.com/datamill/common/noticeOuter.html`
- 圈包入口：`/easyqr/audienceManagement/newAudienceSelectionInner/index.html`
- 接口前缀：`/easyqr/api/`、`/datamill/api/`
- 已发现接口：`/datamill/api/audienceManagement/*`、`/easyqr/api/label/meta/*`、`/datamill/api/common/*`
- Playwright `connectOverCDP` 在当前 Chrome 上握手初始化超时；原生 CDP 可以正常读取和点击页面。

### 待确认约束

- 人群计算/生成人群的具体接口：需要先选择至少一个标签后再抓包确认。
- 自动化接入方式：Chrome CDP 复用登录态，还是官方 API。
- 飞书交互范围：文本、卡片、定时任务。
- 取数页面 `noticeOuter.html` 的具体操作和导出格式。

### 卡点/阻塞

- “人群计算”点击后未产生新的建包接口，当前页面没有已选标签，需要先构造一个最小圈包条件再确认 create/calculate 接口。
- Playwright 连接 Chrome 失败，后续可用原生 CDP 替代，或排查 Playwright 初始化超时原因。

---

## 2026-08-05 15:57:32 +08:00

### 需求变化/新增信息

- 确认无官方 API，自动化走 Chrome CDP 复用已登录态。
- 取数需求当前只取“圈包完成后的人群包人数”。
- 人群管理页面有历史包，可以学习这些包的结构和 payload。
- 飞书交互需要卡片确认。

### 已确认约束

- 接入方式：Chrome CDP，无官方 API。
- 取数范围：圈包完成后的人群包人数。
- 飞书交互：卡片确认。
- 学习来源：人群管理页面的历史人群包 payload。

### 待确认约束

- 人群管理页面的 URL 和列表接口。
- 历史包的 payload 结构是否可以直接复用。
- 卡片确认的具体步骤：预览参数、确认建包、确认取数。
- 是否只支持单个包，还是也要支持批量/模板。
- 取数结果是否需要落地为 Excel/CSV，还是只回传人数。

### 卡点/阻塞

- 需要先打开/定位人群管理页面，读取历史包并学习 payload。

---

## 2026-08-05 16:36:42 +08:00

### 需求变化/新增信息

- 用户要求除了建包 payload，还要拿到平台所有建包标签和标签值。
- 已确认无官方 API，必须通过页面/CDP 抓取标签数据。

### 已确认事实/接口

- 人群列表 API：`GET /datamill/api/growthStrategy/audienceManagement/audienceListNewV2`，返回 `result.data[]`，包含 `id`、`name`、`audienceSize`、`externalCrowdId`。
- 历史包详情 API：`GET /easyqr/api/unilabel/crowd/getCrowdDetail?crowdId=<externalCrowdId>`，返回 `data.condition`、`data.crowdCondition`。
- 人数预计算 API：`POST /easyqr/api/unilabel/crowd/estimateCount`。
- 创建人群 API：`POST /easyqr/api/unilabel/crowd/create`。
- 标签查询 API：`POST /easyqr/api/label/meta/queryLabels`。
- 远程标签值 API：`/easyqr/api/unilabel/common/dimension/*`，需要请求头 `SITE: DATA_MILL`，URL 中的 `@` 占位参数需要去掉。
- 页面请求拦截可用 `Network.setBlockedURLs` 抓 create payload 但不真实建包。

### 已保存产物

- `catalog/payloads/crowd-16045281.raw.json`：历史包原始详情。
- `catalog/payloads/crowd-16045281.parsed.json`：解析后的 condition/crowdCondition。
- `catalog/labels/raw/008-queryLabels.json`：850KB 标签树原始响应。
- `catalog/labels/normalized-labels.json`：714 个标签及静态值。
- `catalog/labels/remote-values.json`：远程标签值抓取结果。
- `catalog/labels/all-labels.json`：最终合并标签目录。
- `catalog/labels/unresolved-labels.json`：无法取到标签值的清单。

### 标签覆盖统计

- 标签总数：714。
- 有标签值：405，共 65921 个值。
- 静态值标签：289。
- 远程值成功：135。
- 远程值失败：245，接口稳定返回 500，页面自身加载时也失败，疑似该账号/平台无可用枚举值。
- 无值/动态行为标签：64。

### 卡点/阻塞

- 245 个 `dmpLabelEnumDim` 标签无法通过当前接口取到枚举值，页面自身也返回 500。
- 部分远程枚举接口一次只返回前 100 条，需要后续确认是否有分页参数。
- 尚未确认生成人群弹窗里“人群分组、数据类型、人群数量设置”是否都需要自动化控制。

### 待确认约束

- 飞书卡片确认流程的具体字段和步骤。
- 建包输入方式：复制历史包改参数，还是从标签目录重新组包。
- 人群数量取数是否需要轮询创建任务完成状态。

---

## 2026-08-05 16:39:32 +08:00

### 需求变化/新增信息

- 用户明确：建包不需要历史包。
- 历史人群包只用于学习 payload/模板，不作为建包输入。
- 后续建包应从标签目录/用户条件重新组包。

### 已确认约束

- 建包输入：不使用历史包复制。
- 测试包：用户要求先创建名为 `test` 的包做链路验证。

### 卡点/阻塞

- 需要在空白圈包页从标签目录选择最简单的测试条件，确认静态/枚举标签的 payload 结构。

---

## 2026-08-05 16:58:22 +08:00

### 测试结果

- 已按用户要求创建名为 `test` 的人群包。
- 建包输入：从空白圈包页按标签目录选择 `性别_new=女` + `学历_new=博士`，未使用历史包。
- 创建成功，最终人数：529196。
- 人群内部 ID：`1785919746117872`。
- 外部 crowdId：`16103794`。
- 状态：生成成功。
- 创建后页面自动跳转到人群列表，可读人数。

### 已确认链路

- 空白圈包页 -> 选择标签和值 -> 生成人群 -> 人群列表返回 `audienceSize`。
- 当前取数需求“只要圈包完成后的人数”可用人群列表接口 `audienceListNewV2` 满足。

### 卡点/阻塞

- 直接调 create API 的 `sourceTag` 签名尚未完全复现，当前真实建包走页面 UI/CDP 驱动可行。
- 后续飞书自动化建议先走 CDP 驱动页面，或继续逆向签名后走 API。

### 待确认约束

- 飞书卡片确认的具体字段和步骤。
- npm 包结构、命令名、发布范围。

---

## 2026-08-05 17:11:18 +08:00

### 开发进展

- 已创建精简 npm 包骨架：`jd4a-databank`，CLI 命令名为 `jd4a`。
- 已实现 Chrome CDP 客户端：连接已登录 Chrome、打开空白圈包页、DOM 搜索/点击/输入。
- 已实现 JD 4A 数坊适配：人群列表、按名称查人数、UI 驱动建包。
- 已实现 lark-cli 飞书入口：文本命令、卡片确认、卡片回调 HTTP 服务。
- 已保存历史 payload 和标签目录到 `catalog/`。

### 命令

- `node src/cli.mjs doctor`：检查 Node、Chrome CDP、4A 登录页、lark-cli。
- `node src/cli.mjs list`：读取人群列表。
- `node src/cli.mjs count --name test`：读取指定人群包人数。
- `node src/cli.mjs create --config examples/jd/create.example.json --dry-run`：预览建包配置。
- `node src/cli.mjs create --config examples/jd/create.example.json`：实际建包。
- `node src/cli.mjs lark-bot --config examples/feishu/bot.config.example.json`：启动飞书机器人。

### 已验证

- 全部 `.mjs` 文件语法检查通过。
- `doctor` 通过：Chrome 150 可连接、4A 页面可找到、lark-cli 1.0.53 可执行。
- `count --name test` 返回 529196，状态 0。
- `list` 可读取人群列表。
- `create --dry-run` 可输出配置预览。

### 待验证/后续

- 飞书卡片回调需要公网地址后做端到端验证。
- `npm install` 后确认 `node_modules/.bin/lark-cli.cmd` 可被项目内解析。
- 建包 UI 自动化目前按示例标签配置写死，后续可扩展到标签目录通用选择。

---

## 2026-08-05 17:22:14 +08:00

### 需求变化/新增信息

- 用户要求所有依赖只存在于项目文件夹内。

### 实施

- 删除未使用的 `playwright-core` 依赖，仅保留 `@larksuite/cli`。
- 运行 `npm install`，已安装到项目 `node_modules`。
- `runtime-paths.mjs` 改为只解析项目内 `node_modules/.bin/lark-cli.cmd`，不再回退全局命令。

### 已验证

- 项目内路径：`D:\Users\Desktop\jd4a\node_modules\.bin\lark-cli.cmd`。
- `doctor` 显示 lark-cli 1.0.83，使用项目内依赖。
- `npm ls --depth=0` 只显示 `@larksuite/cli`。
- 全部 `.mjs` 语法检查通过。

### 备注

- 再次验证 `count --name test` 时，`test` 已不在当前人群列表接口结果中，疑似被外部删除或账号侧变化；此前已记录过该包创建成功且人数为 529196。
- 飞书卡片回调端到端验证仍待公网地址。

---

## 2026-08-05 17:31:02 +08:00

### 需求变化/新增信息

- 用户要求搜索 lark-cli 和飞书开发平台相关配置文档。
- 本机有 lark-shared/lark-openapi-explorer 技能，但完整飞书开发平台文档不在本地。

### 已联网获取文档

- lark-cli 官方仓库 README：`https://github.com/larksuite/cli`
- 飞书开放平台索引：`https://open.feishu.cn/llms.txt`
- 机器人概述：`https://open.feishu.cn/document/client-docs/bot-v3/bot-overview.md`
- 事件订阅概述：`https://open.feishu.cn/document/server-docs/event-subscription-guide/overview.md`
- 回调概述：`https://open.feishu.cn/document/event-subscription-guide/callback-subscription/callback-overview.md`
- 卡片回传交互回调：`https://open.feishu.cn/document/feishu-cards/card-callback-communication.md`

### 项目产物

- 新增 `docs/feishu-configuration.md`：整理 lark-cli 初始化、应用/机器人配置、事件订阅、卡片回调、错误码和本项目配置映射。
- `service.mjs` 已兼容飞书 v2 卡片回调的 `event.action`/`event.context` 结构。

### 已验证

- 全部 `.mjs` 语法检查通过。

### 待确认/后续

- 需要公网回调地址后做飞书卡片端到端验证。

---

## 2026-08-05 17:46:55 +08:00

### 配置进展

- 已为项目配置独立 lark-cli 身份，不修改本机全局 lark-cli 配置。
- 凭据只保存在 `.env` 和 `.lark-home\.lark-cli\config.json`，均已加入 `.gitignore`。
- `auth status` 确认新 App 的 bot 身份 ready。
- 项目内 lark-cli 子进程会注入 `HOME/USERPROFILE` 指向 `.lark-home`。

### 安全说明

- App ID/Secret 未写入项目日志、README 或代码。

---

## 2026-08-05 17:49:20 +08:00

### 关键技术实现与现状

#### lark-cli 项目局部调用

- 只使用项目内 `node_modules/.bin/lark-cli.cmd`，不依赖全局命令。
- 所有 lark-cli 子进程注入 `HOME/USERPROFILE` 指向项目内 `.lark-home`。
- 项目配置保存于 `.lark-home/.lark-cli/config.json`，不修改 `C:\Users\fuya\.lark-cli` 全局配置。
- 飞书消息事件使用 `lark-cli event consume im.message.receive_v1 --as bot`。
- 飞书消息发送使用 `lark-cli im +messages-send --as bot`。
- 卡片按钮回调由项目内 HTTP 服务接收，已兼容飞书 v2 的 `event.action`/`event.context` 结构。

#### Chrome CDP 驱动

- 因 Playwright `connectOverCDP` 在目标 Chrome 上握手初始化超时，改用原生 CDP。
- 通过 `Runtime/DOM/Network` 协议读取页面、搜索 shadow DOM 文本、点击按钮、填写输入框。
- 从已登录 4A 页面执行同源请求，远程标签值接口需要请求头 `SITE: DATA_MILL`，并去掉 URL 中的 `@` 占位参数。

#### JD 4A 数坊链路

- 人群列表：`GET /datamill/api/growthStrategy/audienceManagement/audienceListNewV2`。
- 历史包详情：`GET /easyqr/api/unilabel/crowd/getCrowdDetail`。
- 人数预计算：`POST /easyqr/api/unilabel/crowd/estimateCount`。
- 真实建包当前走空白圈包页 UI/CDP 驱动，不使用历史包复制。
- 取数当前只需读列表接口中的 `audienceSize`。
- 标签目录已保存到 `catalog/labels/`，历史 payload 已保存到 `catalog/payloads/`。

#### 当前状态

- `doctor` 通过：Node、Chrome CDP、4A 登录页、项目内 lark-cli 均可检测。
- `list` 可读取人群列表。
- `create --dry-run` 可输出配置预览。
- `count --name test` 此前验证返回 529196；后续该包不在列表接口结果中，疑似被外部删除或账号侧变化。
- `lark-bot` 代码已实现，但卡片回调端到端验证仍需要公网回调地址。

---

## 2026-08-05 17:55:13 +08:00

### 开发进展

- 修复 `lark-bot` 未注入 messenger 的问题，机器人现在能真正发送文本和卡片。
- 新增 `lark-bot --preview-message 建包` 本地预览模式，不会真正发送飞书消息。
- 已验证预览可输出“确认创建人群包”卡片。
- 全部 `.mjs` 语法检查通过。

### 待验证/后续

- 飞书卡片端到端仍需公网回调地址。
- 启动 `lark-bot` 后需实际在飞书会话中验证“建包 -> 卡片确认 -> 建包 -> 回传人数”。

---

## 2026-08-06 10:19:30 +08:00

### 建包探索结论

- 自动建包搜索输入框是 React 受控组件。
- 程序化设置 value 后，合成 input/change 事件不被 React 接受，输入框会被重新清空。
- 尝试过 native setter、Input.insertText、execCommand、CompositionEvent，当前均不稳定或无法触发搜索。
- 已清理诊断过程中打开的多余人群创建页面，只保留用户原有人群创建页。

### 当前观察到的分类树结构

- 顶部入口：公域标签、私域标签、全部、DMP精选标签、快速圈人。
- 左侧大类：垂直行业、消费者资产、人口属性、用户行为、用户价值、用户偏好、商品偏好、健康领域。
- 点击“人口属性”后未直接展开“自然属性”，需要继续分析分类树的 DOM 可点击节点。

### 后续方向

- 绕开搜索框，改为直接展开分类树选择标签。
- 或确认页面内部搜索 API/React 事件触发方式。
- 或继续逆向 create 接口 sourceTag，直接调 API 建包。

---

## 2026-08-06 10:44:59 +08:00

### 建包自动化修复结果

#### 问题根因

- 4A 搜索输入框是 React 受控组件，新开页面在 React 初始化完成前写入会被清空。
- 修复方式：不再硬编码等待，而是反复写入并验证输入值是否保持、搜索结果是否出现，成功后立即停止。
- `性别_new` 默认已选中“女”，旧流程又点击一次“女”，等于取消选中，导致平台提示“参数配置不全”。
- 修复方式：读取当前已选值，只有“需要但未选中”的值才点击；默认已选的值不再重复点击。
- 标签配置完成后需要点击标签卡右上角关闭图标保存，否则生成人群会被平台拦截。

#### 验证结果

- `node src/cli.mjs create --config examples/jd/create.example.json` 自动建包成功。
- 包名：test。
- 状态：生成成功。
- 人数：529196。
- 内部 ID：1785983995355581。
- 外部 crowdId：16109701。
- 建包完成后会自动关闭新开页面，避免残留标签页。

### 当前状态

- 自动建包 CLI 链路已可用。
- 下一步可继续做飞书卡片确认端到端验证。

---

## 2026-08-06 10:51:37 +08:00

### 需求变化/新增信息

- 用户要求每次建包包名自动加随机数，避免“人群包名称已存在”。

### 实施

- 建包名称自动追加 `MMDDHHMM_随机4位` 后缀，并截断到 40 字符。
- 建包流程增加逐步日志，方便定位后续偶发连接错误。

### 验证结果

- `node src/cli.mjs create --config examples/jd/create.example.json` 自动建包成功。
- 包名：test_08061050_HVPL。
- 状态：生成成功。
- 人数：529196。
- 内部 ID：1785984625377530。
- 外部 crowdId：16109898。

### 备注

- 上一轮失败为偶发 `ErrorEvent`，重跑后成功，当前链路可用。

---

## 2026-08-06 11:21:58 +08:00

### API 建包模式

- 已确认 `sourceTag = HmacSHA256(condition字符串, 固定base64 key)`。
- condition 字符串需要在每个标签对象末尾追加 `isAddedFromMenu:false`。
- 已保存静态标签建包模板：`catalog/payloads/create-template.json`。
- 已实现 `createCrowdViaApi`：读取模板 condition、生成随机包名、计算 sourceTag、直接 POST create、轮询人数。
- `create` 命令配置 `apiMode: true` 时走 API；飞书卡片确认也已切换为 API 模式。

### 验证结果

- API 建包成功。
- 包名：test_08061117_S2QQ。
- 状态：生成成功。
- 人数：529196。
- 内部 ID：1785986223901048。
- 外部 crowdId：16110314。
- `jd4a-bot` 已用 pm2 重启加载最新代码。

### 当前状态

- CLI 建包支持 API 模式。
- 飞书卡片确认代码已指向 API 模式。
- 待用户实际在飞书里发“建包”点卡片确认做端到端验证。

---

## 2026-08-06 11:29:46 +08:00

### 飞书结果回传优化

- 问题：API 建包成功但结果卡等“生成完成”后才发送，用户已在平台看到建包成功，反馈太慢。
- 修复：API 提交成功后立即回“已提交，正在生成人群包”，不再等待生成完成。
- 人数生成完成后由后台异步轮询并补发最终人数/状态。
- `jd4a-bot` 已重启加载最新逻辑。

### 当前状态

- 等待用户在飞书再次执行“建包 -> 确认创建”验证即时回执和异步人数回传。

---

## 2026-08-06 12:04:39 +08:00

### 飞书卡片中文乱码与重复成功卡修复

- 问题：飞书卡片出现 `????` 中文乱码，且“已提交”和“生成成功”都显示“创建成功”，看起来重复发送结果卡。
- 原因：补丁写入时中文被 shell 转坏；提交卡复用了成功卡标题。
- 修复：中文改为 Unicode 转义；新增 `submittedCard`，提交时显示“已提交”，生成完成后再显示“创建成功”。
- `jd4a-bot` 已重启加载修复。

### 待验证

- 用户再次在飞书执行“建包 -> 确认创建”，确认中文正常且只发一次成功结果卡。

---

## 2026-08-06 14:34:19 +08:00

### 历史包复刻路径记录

- 已验证可用的复制入口：直接打开 `https://4a.jd.com/easyqr/audienceManagement/newAudienceSelectionInner/index.html?status=copy&audienceId=<externalCrowdId>`。
- 进入复制页后：等待页面加载 -> 点击“生成人群” -> 弹窗输入新包名 -> 点击“确定” -> 人群列表轮询人数。
- 之前也验证过：从人群列表点击“复制”按钮可打开同页，但按钮定位依赖列表 DOM，当前脚本定位失败。

### 当前失败原因

- 复刻按钮定位失败：搜索“复制”文本后没有匹配到目标历史包行。
- 改用直接复制 URL 后应绕过按钮定位问题。

### 待验证

- 直接用复制 URL + CDP 生成新包，确认完整复刻链路。

---

## 2026-08-06 14:42:40 +08:00

### 历史包复刻验证结果

- 使用直接复制 URL：`?status=copy&audienceId=16045281` 成功进入历史包复制页。
- 通过 CDP 点击“生成人群”、输入随机新包名、点击“确定”后成功提交。
- 新包名：copy_08061435_OHRR。
- 外部 crowdId：16114048。
- 状态：生成中（status=1）。
- 复刻提交链路可用，生成完成时间待观察。

### 后续实现

- 飞书主菜单只保留“历史包复刻”按钮。
- 支持 CSV 表格：第二行原始包基线，后续每行复制一个包，空列继承基线，第一列包名空则自动生成。

---

## 2026-08-06 15:27:01 +08:00

### 可复用成功模块记录

- `connectToJdPage`：连接已打开的 4A 页面；无页面时先打开列表页，再复用此函数连接。
- `captureResponseBody`：原生 WebSocket 抓包，已成功用于抓取历史包详情。
- `copyOneHistoricalPackage`：直接使用 `status=copy&audienceId=` 复制 URL，再 CDP 生成新包。
- `copyHistoricalFromParsed/Table/File`：Excel/CSV 批量复刻，第 1 行表头、第 2 行基线、第 3 行起数据。
- `buildCopyTemplateFile`：按历史包名生成 Excel 模板，表头为标签/关键词，第二行为原始值。
- `createCrowdFromConfig`：CDP 页面建包，当前稳定可复用。
- `parseTableBuffer`：使用 `xlsx` 解析 Excel。
- 包名统一追加 `_MMDDHHMM_随机4位`，避免重名。

### 当前飞书流程

- 主菜单：历史包复刻按钮。
- 用户发送 `复刻 <原包名>`：bot 生成 Excel 模板并发回。
- 用户回传 Excel/CSV：bot 解析并批量复制。
- Excel 文件上传的自动下载解析仍在接入中。

---

## 2026-08-06 15:43:04 +08:00

### 复刻模板与飞书流程完善

- 模板表头已包含历史包全部可改字段：关键词、开始日期、结束日期、时间类型、频次、维度、渠道、快捷时间。
- 飞书主菜单改为单个“历史包复刻”按钮。
- 点击按钮后引导发送 `复刻 <原包名>`。
- bot 自动生成 Excel 模板并发回飞书。
- 飞书复刻流程信息已改为卡片发送。
- 已接入飞书 Excel 文件上传自动下载解析，并执行批量复刻。

### 当前可复用模块

- `captureResponseBody`：原生 WebSocket 抓包。
- `buildCopyTemplateFile`：生成可填写 Excel 模板。
- `parseTableBuffer`：解析 Excel/CSV。
- `copyHistoricalFromParsed/Table/File`：批量复刻。
- `copyOneHistoricalPackage`：直接复制 URL + CDP 建包。
- `createCrowdFromConfig`：CDP 页面建包。
- 包名自动追加 `_MMDDHHMM_随机4位`。

### 待办

- Excel 中填写的新值尚未应用到复刻后的人群条件，目前先按基线复制并只改包名。
- 后续需要把模板字段值映射回历史包 condition 并应用到建包。

---

## 2026-08-06 15:56:07 +08:00

### create envelope 抓取成功

- 实现 `captureCreateEnvelope`：打开历史包复制页，拦截一次真实生成请求。
- 成功抓取当前会话的请求头、uuid、body、sourceTag。
- 搜索包 sample sourceTag：6becaffc...，与 HmacSHA256(condition, base64 key) 一致。
- 下一步：用抓到的 envelope 重放 API 建包，验证平台是否真正创建并计算成功。

---

## 2026-08-06 17:08:18 +08:00

### 需求变化/新增信息

- 项目实际不需要创建人群包。
- 只使用“人群计算”接口获取预估人数，不调用 create。
- create/update 已在人数预估代码中显式拦截。

### 已确认事实/实现

- `estimateCount` 返回 `code:200, data:<人数>`，不建包。
- 已实现 `estimateCrowdCount`，只调 `/easyqr/api/unilabel/crowd/estimateCount`。
- 已实现条件生成器支持交/并/差：`AND/OR/NOT`。
- 平台 operator：交=AND、并=OR、差=NOT，type=1。

### 验证结果

- 简单条件：性别_new=女 + 学历_new=博士 -> 预估人数 535208。
- 多标签复杂条件：年龄_new(26~30岁) 交 职业_new(金融从业者) 并 学历_new(博士) -> 预估人数 1741298。
- 全程未触发 create/update。

### 后续

- 飞书主菜单需要改为“计算人数”。
- 建包/复刻入口从 CLI 已移除，服务侧也会移除。

---

## 2026-08-06 17:14:27 +08:00

### 需求变化/新增信息

- 项目实际不需要创建人群包。
- 只使用“人群计算”接口获取预估人数，不调用 create。
- create/update 已在人数预估代码中显式拦截。

### 已确认事实/实现

- estimateCount 返回 code:200, data:<人数>，不建包。
- 已实现 estimateCrowdCount，只调 /easyqr/api/unilabel/crowd/estimateCount。
- 已实现条件生成器支持交/并/差：AND/OR/NOT。
- 平台 operator：交=AND、并=OR、差=NOT，type=1。
- 飞书主菜单已改为“计算人数”，移除建包/复刻入口。
- CLI create 路由已移除，package.json create 脚本改为 estimate。

### 验证结果

- 简单条件：性别_new=女 + 学历_new=博士 -> 预估人数 535208。
- 多标签复杂条件：年龄_new(26~30岁) 交 职业_new(金融从业者) 并 学历_new(博士) -> 预估人数 1741298。
- 全程未触发 create/update。

### 后续

- 飞书支持“计算人数”按钮和“计算人数 {JSON}”自定义条件。
- 进一步可考虑在飞书里上传 Excel/CSV 条件表，仍只计算人数。

- 已删除 create/copy 命令文件和复刻模块，create 函数加硬拦截，只保留 estimateCount。

- 飞书“计算人数”改为场景选择：A=购买+广告+4A分布，B=浏览+广告；新增批量字段规则卡片。

- 场景卡改为：点 A 直接显示 A 字段规则卡，点 B 直接显示 B 字段规则卡；每张卡内含对应“计算”按钮。


- 新增 A/B 场景卡、各自字段规则卡、Excel 模板下载和上传批量计算；仍只调 estimateCount，不建包。


---

## 2026-08-07 11:36:36 +08:00

### 验证反馈/问题

- A 验证 Excel 失败原因：默认条件返回预估人数 0，部分请求碰到平台限流。
- 平台明确：购买行为新/老客 new/old 不支持人数预估，应使用 nolimit。
- 已生成 A-verify-v2.xlsx，移除 new 值，并在填写说明中标注。
- 已修复飞书文件下载：改用 message.resource.get 接口。
- 已修复“开始计算”无反馈：先发“正在计算”提示卡。
- git 已初始化，提交 0.1.0，标签 v0.1.0。

### 后续

- 更新字典：新/老客 new/old 标记为不支持人数预估。
- A 默认条件如仍返回 0，需确认实际业务的品牌/时间/4A状态。


---

## 2026-08-07 11:56:21 +08:00

### 当前状态与决策

- 平台 estimateCount 频控严格，已加全局 2 秒最小间隔、触发限流后 30 秒冷却。
- 确认新/老客 new/old 不支持人数预估，新客细分 historyNew/365New/180New 同样按不支持处理。
- dealBetween、modelFlag self/pop、trialFlag=0、4A appeal/act/advocate 尚未得到干净验证，受限流影响。
- 暂时不再进一步改造风控，等平台限流恢复后继续验证。
- 需更新字典：新/老客标记为不支持人数预估，其他待验证。


---

## 2026-08-07 12:04:39 +08:00

### 字段验证结果

- modelFlag=self 可请求，返回预估人数 0。
- trialFlag=0 可请求，返回预估人数 0。
- 4A status=appeal 可请求，返回预估人数 0。
- price=dealBetween 返回通用“预估失败，请重试”，暂按不支持人数预估处理。
- 已更新字典：dealBetween 标记为不支持，价格提示使用 nolimit 或 between。


---

## 2026-08-07 12:07:30 +08:00

### dealBetween 修正

- 确认 dealBetween 支持人数预估，但必须带 value，例如 dealBetween:1,100。
- 已修正 Excel 解析：dealBetween 单独填会报“需要范围”；填 dealBetween:1,100 才可生成合法 payload。
- 已更新字典和可选值字典 Excel。


---

## 2026-08-07 14:56:14 +08:00

### 新增场景方法论

1. 确定场景条件：单行为还是多行为组合。
2. 从平台前端 JS 或已有 payload 确认每个行为卡的字段结构。
3. 新型行为卡必须抓一次真实 estimateCount 请求，不能猜。
4. 建立场景配置/Excel 模板，第一行表头、第二行示例不计算。
5. 新增飞书场景按钮、规则卡、模板下载、上传解析。
6. 动态品牌/广告线/类目进行权限校验，避免越权。
7. 限流控制后逐条验证，写入字典和日志。

### C 场景实现

- C 为单行为，支持：购买/浏览/加购/关注/搜索/好评/分享/咨询/广告。
- 用户选择行为后，只填 SKU 和绝对时间。
- 已实现 C 行为选择卡、C 规则卡、C 模板下载、C Excel 解析。


---

## 2026-08-07 17:05:01 +08:00

### 修复记录

- 购买行为 SKU 维度人数全部相同的原因：复用品牌维度卡时保留了 brandName/brandCode，导致平台按品牌计算。
- 已修复：C 场景 SKU 维度时清除 brandName/brandCode/cateList/categoryName/keyWord/shopCode/shopName/startRelativeDay/endRelativeDay。
- CDP 实测确认购买 SKU 请求不再包含品牌字段。
- 修复后 10127054621223 返回 133，与之前的 95 不再相同。
- 进度卡已补充：显示当前 X/Y、当前条件名、成功/失败数、当前人数或失败原因。
- 使用单张卡片通过 updateCard 每完成一条刷新。

---

## 2026-08-10 10:25:32 +08:00

### 项目改名

- npm 包名从 jd4a-databank 改为 jd4a。
- 已同步更新 package.json、package-lock.json、README.md、channel-client 的 source 标识。
- 重新打包生成 jd4a-0.2.0.tgz，旧的 jd4a-databank-0.2.0.tgz 已删除。