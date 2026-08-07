import { readFileSync } from "node:fs";
import path from "node:path";
import { LoggerLevel, createLarkChannel } from "@larksuiteoapi/node-sdk";
import { getRuntimePaths } from "../runtime-paths.mjs";

const envCache = {};

function loadEnv() {
  const envPath = path.join(getRuntimePaths().projectRoot, ".env");
  try {
    const raw = readFileSync(envPath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (match) envCache[match[1]] = match[2];
    }
  } catch {
    // .env is optional when credentials come from the process environment.
  }
  return envCache;
}

function readEnv(name) {
  if (!name) return "";
  return process.env[name] || loadEnv()[name] || "";
}

export function loadChannelCredentials(config) {
  return {
    appId:
      readEnv(config.feishu?.appIdEnv) ||
      config.feishu?.appId ||
      "",
    appSecret:
      readEnv(config.feishu?.appSecretEnv) ||
      config.feishu?.appSecret ||
      "",
  };
}

export function createChannelTransport({ config, service }) {
  const credentials = loadChannelCredentials(config);
  if (!credentials.appId || !credentials.appSecret) {
    throw new Error(
      `Missing channel credentials. Please set ${config.feishu?.appIdEnv} and ${config.feishu?.appSecretEnv}.`,
    );
  }

  const channel = createLarkChannel({
    appId: credentials.appId,
    appSecret: credentials.appSecret,
    transport: "websocket",
    includeRawEvent: true,
    loggerLevel: LoggerLevel.info,
    source: "jd4a-databank",
    policy: {
      groupAllowlist: config.bot?.allowedChatIds?.length
        ? config.bot.allowedChatIds
        : undefined,
      dmMode: "enabled",
      requireMention: false,
      respondToMentionAll: true,
    },
  });

  channel.on({
    message: async (message) => {
      let contentPayload = message.content;
      try {
        contentPayload = typeof message.content === "string" ? JSON.parse(message.content) : message.content;
      } catch {}
      const contentResources = Array.isArray(contentPayload?.resources)
        ? contentPayload.resources
        : contentPayload?.file_key
          ? [{ fileKey: contentPayload.file_key, type: "file", fileName: contentPayload.file_name || "" }]
          : [];
      const resources = Array.isArray(message.resources) ? message.resources : contentResources;
      if (resources.length) {
        console.error("[lark-message] file resources=" + JSON.stringify(resources));
      }
      await service.handleMessageEvent({
        chat_id: message.chatId,
        message_id: message.messageId,
        message_type: message.rawContentType,
        content: message.content,
        resources,
        mentioned_bot: Boolean(message.mentionedBot),
        mention_all: Boolean(message.mentionAll),
        mentions: Array.isArray(message.mentions) ? message.mentions : [],
        raw: message.raw,
      });
    },
    cardAction: async (event) => {
      return service.handleCardAction({
        event: {
          operator: {
            open_id: event.operator?.openId,
          },
          action: {
            value: event.action?.value,
            tag: event.action?.tag,
            name: event.action?.name,
            option: event.action?.option,
          },
          context: {
            open_chat_id: event.chatId,
            open_message_id: event.messageId,
          },
        },
      });
    },
    reject: (evt) => {
      console.error(
        `[lark-channel] reject msg=${evt.messageId} reason=${evt.reason} chatId=${evt.chatId}`,
      );
    },
    error: (error) => {
      console.error(`[lark-channel] error: ${error.message}`);
    },
    reconnecting: () => {
      console.error("[lark-channel] reconnecting");
    },
    reconnected: () => {
      console.error("[lark-channel] reconnected");
    },
  });

  return {
    messenger: {
      sendInteractiveCard({ chatId, card }) {
        return channel.send(chatId, { card });
      },
      updateCard(messageId, card) {
        return channel.updateCard(messageId, card);
      },
      sendTextMessage({ chatId, text }) {
        return channel.send(chatId, { text });
      },
      sendFileMessage({ chatId, filePath, fileName }) {
        return channel.send(chatId, {
          file: { source: filePath, fileName },
        });
      },
      async downloadResource({ messageId, fileKey, type }) {
        const result = await channel.rawClient.im.v1.messageResource.get({
          params: { type: type === "image" ? "image" : "file" },
          path: { message_id: messageId, file_key: fileKey },
        });
        const stream = result.getReadableStream();
        const chunks = [];
        for await (const chunk of stream) chunks.push(Buffer.from(chunk));
        return Buffer.concat(chunks);
      },
    },
    async start() {
      await channel.connect();
    },
    async stop() {
      await channel.disconnect();
    },
  };
}
