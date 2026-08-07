import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  sendInteractiveCard,
  sendTextMessage,
  startMessageConsumer,
} from "../../lib/feishu/lark-cli-client.mjs";
import { createChannelTransport } from "../../lib/feishu/channel-client.mjs";
import { startBotHttpServer } from "../../lib/feishu/http-server.mjs";
import { FeishuService } from "../../lib/feishu/service.mjs";

export async function runLarkBot(options = {}) {
  const configPath = path.resolve(options.config || "examples/feishu/bot.config.example.json");
  const config = JSON.parse(await readFile(configPath, "utf8"));
  const service = new FeishuService(config);
  service.setMessenger({
    sendTextMessage: ({ chatId, text }) => sendTextMessage({ chatId, text }),
    sendInteractiveCard: ({ chatId, card }) =>
      sendInteractiveCard({ chatId, card }),
  });

  if (options["preview-message"]) {
    const previews = [];
    service.setMessenger({
      sendTextMessage: async ({ text }) => {
        previews.push({ type: "text", text });
      },
      sendInteractiveCard: async ({ card }) => {
        previews.push({ type: "card", card });
      },
    });
    await service.handleMessageEvent({
      chat_id: "oc_preview",
      content: JSON.stringify({ text: options["preview-message"] }),
    });
    console.log(JSON.stringify(previews, null, 2));
    return;
  }

  let channelHandle = null;
  if (config.bot?.messageSource === "channel_sdk" || config.bot?.interactionSource === "channel_sdk") {
    channelHandle = createChannelTransport({ config, service });
    service.setMessenger(channelHandle.messenger);
    await channelHandle.start();
    console.error("[lark-bot] official SDK channel connected");
  }

  let serverHandle = null;
  if (config.bot?.interactionSource === "http_callback") {
    serverHandle = await startBotHttpServer({ config, service });
    console.error(
      `[lark-bot] callback server listening on http://${config.bot.listenHost}:${config.bot.listenPort}`,
    );
  }

  let consumerHandle = null;
  if (config.bot?.messageSource === "lark_cli_event") {
    consumerHandle = startMessageConsumer({
      eventKey: config.bot.messageEventKey,
      onEvent: (event) => {
        service.handleMessageEvent(event).catch((error) => {
          console.error(`[lark-bot] event failed: ${error.stack || error.message}`);
        });
      },
      onError: (error) => {
        console.error(`[lark-bot] ${error.message}`);
      },
      onReady: (line) => {
        console.error(`[lark-bot] ${line}`);
      },
    });
  }

  const shutdown = async () => {
    if (channelHandle) await channelHandle.stop();
    consumerHandle?.stop();
    if (serverHandle) await serverHandle.close();
    process.exit(0);
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);

  await new Promise(() => {});
}
