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

## 事件订阅

官方入口：

- 事件概述：<https://open.feishu.cn/document/server-docs/event-subscription-guide/overview.md>
- 事件与回调模块：<https://open.feishu.cn/llms-docs/zh-CN/llms-events-and-callbacks.txt>

本项目使用：

```text
lark-cli event consume im.message.receive_v1 --as bot
```

需要在开发者后台订阅 `im.message.receive_v1`，并选择“使用长连接接收事件”或“将事件发送至开发者服务器”。

事件处理必须在 3 秒内返回成功；长连接模式无需单独处理验签/解密。

## 卡片回调

官方入口：

- 卡片回传交互回调：<https://open.feishu.cn/document/feishu-cards/card-callback-communication.md>
- 回调概述：<https://open.feishu.cn/document/event-subscription-guide/callback-subscription/callback-overview.md>

新版回调类型：

```text
card.action.trigger
```

回调结构关键字段：

```json
{
  "event": {
    "operator": { "open_id": "ou_xxx" },
    "action": { "value": { "action": "confirm_create" } },
    "context": { "open_message_id": "om_xxx", "open_chat_id": "oc_xxx" }
  }
}
```

需要在开发者后台“开发配置 > 事件与回调 > 回调配置”中配置公网回调地址，并订阅“卡片回传交互”回调。

常见错误码：

| 错误码 | 含义 |
| --- | --- |
| 200340 | 未配置卡片回调地址或地址无效 |
| 200341 | 回调服务未在 3 秒内响应 |
| 200342 | 无法建立 TCP 连接 |
| 200671 | 回调服务返回非 HTTP 200 |
| 200672 | 回调响应体格式错误 |

## 本项目配置映射

示例配置：`examples/feishu/bot.config.example.json`

| 配置项 | 说明 |
| --- | --- |
| `bot.messageEventKey` | 事件订阅 Key，本项目为 `im.message.receive_v1` |
| `bot.messageSource` | `lark_cli_event` 表示用 lark-cli 消费事件 |
| `bot.interactionSource` | `http_callback` 表示用本地 HTTP 接收卡片回调 |
| `bot.publicBaseUrl` | 卡片回调公网地址 |
| `bot.callbackPath` | 卡片回调路径 |
| `feishu.appIdEnv` | App ID 环境变量名 |
| `feishu.appSecretEnv` | App Secret 环境变量名 |

