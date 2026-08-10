# 飞书与 lark-cli 配置说明

本文档整理自官方文档，作为本项目飞书接入配置参考。

## lark-cli 安装与初始化

官方仓库：<https://github.com/larksuite/cli>

```bash
npx @larksuite/cli@latest install
lark-cli config init --new
lark-cli auth login --recommend
lark-cli auth status
```

本项目的依赖已收敛到项目内 `node_modules`，运行时只使用：

```text
node_modules/.bin/lark-cli.cmd
```

## 飞书开发者后台配置

1. 打开 <https://open.feishu.cn/app> 创建企业自建应用。
2. 在“应用能力”中开启机器人。
3. 在“权限管理”中至少开通：
   - `im:message.p2p_msg:readonly`：接收单聊消息
   - `im:message:send_as_bot`：以机器人身份发送消息
4. 发布应用版本，并由企业管理员审核通过。

## 事件与回调（推荐长连接）

在飞书开发者后台“事件与回调”中：

- 事件配置：勾选“使用长连接接收事件”
- 回调配置：勾选“使用长连接接收回调”
- 事件订阅：`im.message.receive_v1`
- 回调订阅：卡片回传交互

本项目推荐的 SDK 通道使用 `channel_sdk`，事件和卡片交互都通过飞书长连接完成，不需要公网回调地址，也不需要验证令牌。

## 旧模式（可选）

如果使用 `lark-cli event consume` 接收事件、本地 HTTP 接收卡片回调，才需要配置：

- `bot.config.example.json`
- `bot.publicBaseUrl`
- 飞书后台公网回调地址

常见回调错误码：

| 错误码 | 含义 |
| --- | --- |
| 200340 | 未配置卡片回调地址或地址无效 |
| 200341 | 回调服务未在 3 秒内响应 |
| 200342 | 无法建立 TCP 连接 |
| 200671 | 回调服务返回非 HTTP 200 |
| 200672 | 回调响应体格式错误 |
## 本项目配置映射

推荐配置：`examples/feishu/bot.config.sdk.example.json`，使用 SDK 长连接，事件和卡片回调都不需要公网地址。

旧模式配置：`examples/feishu/bot.config.example.json`，需要公网回调地址。

| 配置项 | 说明 |
| --- | --- |
| `feishu.sendMode` | `channel_sdk` 或 `lark_cli` |
| `bot.messageEventKey` | 事件订阅 Key，本项目为 `im.message.receive_v1` |
| `bot.messageSource` | `channel_sdk` 或 `lark_cli_event` |
| `bot.interactionSource` | `channel_sdk` 或 `http_callback` |
| `bot.publicBaseUrl` | 旧模式卡片回调公网地址 |
| `bot.callbackPath` | 旧模式卡片回调路径 |
| `feishu.appIdEnv` | App ID 环境变量名 |
| `feishu.appSecretEnv` | App Secret 环境变量名 |
| `feishu.callbackTokenEnv` | 旧模式可选验证令牌，长连接下可留空 |
