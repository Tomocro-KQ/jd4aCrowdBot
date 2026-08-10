import { readFile } from "node:fs/promises";
import path from "node:path";
import { estimateBatch, estimateCrowdCount } from "../jd/audience-api.mjs";
import { generateBatchResultFile, generateBatchTemplateFile, generateCTemplateFile, parseBatchTemplateBuffer } from "../jd/batch-template.mjs";
import { refreshFullDynamicOptions } from "../jd/dynamic-options.mjs";
import { C_BEHAVIORS } from "../jd/c-behaviors.mjs";
import { generateDictionaryFile } from "../jd/dictionary-template.mjs";
import { batchParseCard, batchResultCard, behaviorSelectCard, cBehaviorFieldCard, estimateResultCard, estimateScenarioCard, instructionsCard, menuCard, scenarioFieldCard, scenarioModeCard } from "./cards.mjs";

const BUSINESS_SCENARIOS = [
  {
    key: "A",
    label: "A\uff1a\u8d2d\u4e70+\u5e7f\u544a+4A\u5206\u5e03",
    action: "scenario_a",
    estimateAction: "estimate_a",
    configPath: "examples/jd/estimate.business.a.json",
  },
  {
    key: "B",
    label: "B\uff1a\u6d4f\u89c8+\u5e7f\u544a",
    action: "scenario_b",
    estimateAction: "estimate_b",
    configPath: "examples/jd/estimate.business.b.json",
  },
  {
    key: "C",
    label: "C\uff1a\u5355\u884c\u4e3a",
    action: "scenario_c",
    estimateAction: "",
    configPath: "",
  },
];

function extractText(event) {
  const content =
    event?.content ||
    event?.raw?.event?.message?.content ||
    "";
  if (typeof content !== "string") return "";
  try {
    const parsed = JSON.parse(content);
    return String(parsed.text || parsed.content || "").trim();
  } catch {
    return content.trim();
  }
}

function chatIdFromEvent(event) {
  return event?.chat_id || event?.raw?.event?.message?.chat_id || "";
}

function summarizeConfig(config) {
  if (Array.isArray(config?.condition)) {
    const parts = [];
    const walk = (nodes) => {
      for (const node of nodes || []) {
        if (node.cardTitle) {
          let label = node.cardTitle;
          if (node.status) label += "/" + node.status;
          parts.push(label);
        }
        if (Array.isArray(node.children)) walk(node.children);
      }
    };
    walk(config.condition);
    return parts.length ? "\u6761\u4ef6\uff1a" + parts.join(" \u4ea4 ") : "\u6761\u4ef6\uff1a\u9ed8\u8ba4";
  }
  const parts = [];
  let lastWasOperator = false;
  for (const item of config?.labels || []) {
    if (item.operator) {
      const opMap = {
        AND: "\u4ea4",
        OR: "\u5e76",
        NOT: "\u5dee",
        EXCLUDE: "\u5dee",
      };
      parts.push(opMap[String(item.operator).toUpperCase()] || item.operator);
      lastWasOperator = true;
      continue;
    }
    if (parts.length && !lastWasOperator) parts.push("\u4ea4");
    const name = item.label || String(item.labelId ?? "");
    const values = Array.isArray(item.values) ? item.values.join("\u3001") : "";
    parts.push(name + "\uff08" + values + "\uff09");
    lastWasOperator = false;
  }
  return parts.length ? "\u6761\u4ef6\uff1a" + parts.join(" ") : "\u6761\u4ef6\uff1a\u9ed8\u8ba4";
}

function buildBatchSummary(results) {
  const okResults = (results || []).filter((row) => row.ok);
  const total = okResults.reduce((sum, row) => sum + (Number(row.count) || 0), 0);
  return {
    ok: okResults.length === (results || []).length,
    text: "\u6210\u529f " + okResults.length + "/" + (results || []).length + (okResults.length ? "\uff0c\u603b\u9884\u4f30\u4eba\u6570 " + total.toLocaleString("zh-CN") : ""),
  };
}

export class FeishuService {
  constructor(config) {
    this.config = config;
    this.messenger = null;
    this.lastBatch = new Map();
    this.pendingBatch = new Map();
  }

  setMessenger(messenger) {
    this.messenger = messenger;
  }

  async sendBatchTemplate({ chatId, scenario, mode = "brand" }) {
    try {
      const filePath = path.resolve("catalog/templates", "jd4a-batch-" + scenario + "-" + mode + ".xlsx");
      await generateBatchTemplateFile({ filePath, scenario, mode });
      await this.messenger?.sendFileMessage({
        chatId,
        filePath,
        fileName: "jd4a-batch-" + scenario + ".xlsx",
      });
      await this.messenger?.sendInteractiveCard({
        chatId,
        card: instructionsCard({ text: "模板已发送，请填写后回传 Excel" }),
      });
    } catch (error) {
      await this.messenger?.sendInteractiveCard({
        chatId,
        card: instructionsCard({ text: "模板生成失败：" + error.message }),
      });
    }
  }

  async runEstimate({ chatId, estimateConfig, estimateConfigPath }) {
    let config = estimateConfig;
    if (!config && estimateConfigPath) {
      config = JSON.parse(await readFile(path.resolve(estimateConfigPath), "utf8"));
    }
    if (!config) {
      const defaultPath = path.resolve(
        this.config.jd?.defaultEstimateConfig || "examples/jd/estimate.complex.example.json",
      );
      config = JSON.parse(await readFile(defaultPath, "utf8"));
    }
    const result = await estimateCrowdCount({
      cdpUrl: this.config.jd?.cdpUrl,
      config,
    });
    const parsed = result?.parsed || {};
    const rawCount = Number(parsed.data);
    const count = Number.isFinite(rawCount) ? rawCount : null;
    const codeOk = parsed.code === 200 || parsed.code === 0 || Number(parsed.code) === 200;
    if (codeOk && count !== null) {
      await this.messenger?.sendInteractiveCard({
        chatId,
        card: estimateResultCard({
          ok: true,
          text: summarizeConfig(config) + "\n\u9884\u4f30\u4eba\u6570\uff1a" + count.toLocaleString("zh-CN"),
        }),
      });
      return;
    }
    await this.messenger?.sendInteractiveCard({
      chatId,
      card: estimateResultCard({
        ok: false,
        text: "\u4eba\u7fa4\u8ba1\u7b97\u672a\u8fd4\u56de\u6709\u6548\u4eba\u6570\n" + (result?.raw || "").slice(0, 600),
      }),
    });
  }

  async handleMessageEvent(event) {
    const chatId = chatIdFromEvent(event);
    if (!chatId) return;
    const rawContent = event?.content || event?.raw?.event?.message?.content || "";
    let parsedContent = null;
    try {
      parsedContent = typeof rawContent === "string" ? JSON.parse(rawContent) : rawContent;
    } catch {}
    const contentResources = Array.isArray(parsedContent?.resources)
      ? parsedContent.resources
      : parsedContent?.file_key
        ? [{ fileKey: parsedContent.file_key, type: "file", fileName: parsedContent.file_name || "" }]
        : [];
    const resources = Array.isArray(event?.resources) && event.resources.length
      ? event.resources
      : contentResources;
    if (resources.length) {
      try {
        const resource = resources[0] || {};
        const buffer = await this.messenger?.downloadResource({
          messageId: event.message_id,
          fileKey: resource.fileKey,
          type: resource.type || "file",
        });
        if (buffer) {
          const { calculations } = await parseBatchTemplateBuffer(buffer);
          if (!calculations.length) throw new Error("No rows found");
          this.pendingBatch.set(chatId, { calculations });
          await this.messenger?.sendInteractiveCard({
            chatId,
            card: batchParseCard({ calculations }),
          });
        }
      } catch (error) {
        await this.messenger?.sendInteractiveCard({
          chatId,
          card: instructionsCard({ text: "批量计算失败：" + error.message }),
        });
      }
      return;
    }
    const text = extractText(event);
    if (!text) return;

    if (/^\u83dc\u5355$|^\u5e2e\u52a9$/.test(text)) {
      await this.messenger?.sendInteractiveCard({ chatId, card: menuCard() });
      return;
    }

    const estimateMatch = text.match(/^\u8ba1\u7b97\u4eba\u6570(?:\s+([\s\S]+))?$/);
    if (estimateMatch) {
      const rawConfig = estimateMatch[1];
      if (!rawConfig) {
        await this.messenger?.sendInteractiveCard({
          chatId,
          card: estimateScenarioCard({ scenarios: BUSINESS_SCENARIOS }),
        });
        return;
      }
      try {
        const estimateConfig = JSON.parse(rawConfig);
        await this.runEstimate({ chatId, estimateConfig });
      } catch (error) {
        await this.messenger?.sendInteractiveCard({
          chatId,
          card: instructionsCard({
            text: "\u8ba1\u7b97\u5931\u8d25\uff1a" + error.message,
          }),
        });
      }
      return;
    }

    await this.messenger?.sendInteractiveCard({
      chatId,
      card: instructionsCard({
        text: "\u53d1\u9001\u201c\u8ba1\u7b97\u4eba\u6570\u201d\u6216\u70b9\u51fb\u4e3b\u83dc\u5355\u6309\u94ae\u3002",
      }),
    });
  }

  async handleCardAction(payload) {
    const event = payload?.event || {};
    const value = event?.action?.value || payload?.action?.value || {};
    const chatId =
      event?.context?.open_chat_id ||
      payload?.context?.open_chat_id ||
      payload?.open_chat_id ||
      "";
    if (!chatId) return { code: 0 };

        if (value.action === "download_dictionary") {
      try {
        await this.messenger?.sendInteractiveCard({
          chatId,
          card: instructionsCard({ text: "正在获取平台动态值并生成字典..." }),
        });
        const dynamic = await refreshFullDynamicOptions({ cdpUrl: this.config.jd?.cdpUrl });
        const filePath = path.resolve("catalog/dictionaries", "field-dictionary-" + Date.now() + ".xlsx");
        await generateDictionaryFile({ filePath, dynamic });
        await this.messenger?.sendFileMessage({ chatId, filePath, fileName: path.basename(filePath) });
      } catch (error) {
        await this.messenger?.sendInteractiveCard({
          chatId,
          card: instructionsCard({ text: "动态字典获取失败，请稍后重试" }),
        });
      }
      return { code: 0 };
    }
    if (value.action === "start_batch_calculation") {
      const pending = this.pendingBatch.get(chatId);
      if (!pending) {
        await this.messenger?.sendInteractiveCard({
          chatId,
          card: instructionsCard({ text: "暂无可计算的解析结果" }),
        });
        return { code: 0 };
      }
      try {
        const progressRef = { messageId: "" };
        const progressState = { ok: 0, fail: 0 };
        const sent = await this.messenger?.sendInteractiveCard({
          chatId,
          card: instructionsCard({ text: "正在计算：0/" + pending.calculations.length }),
        });
        progressRef.messageId = sent?.messageId || "";
        console.error("[batch] start calculations=" + pending.calculations.length);
        const results = await estimateBatch({
          cdpUrl: this.config.jd?.cdpUrl,
          calculations: pending.calculations,
          onProgress: async ({ done, total, result }) => {
            if (result?.ok) progressState.ok += 1; else progressState.fail += 1;
            const detail = result?.ok ? ("预估人数：" + (result.count ?? "-")) : ("失败原因：" + String(result.error || "").slice(0, 80));
            const card = instructionsCard({ text: "正在计算：" + done + "/" + total + "\\n当前：" + (result?.name || "-") + "\\n成功：" + progressState.ok + "，失败：" + progressState.fail + "\\n" + detail });
            if (progressRef.messageId && this.messenger?.updateCard) {
              await this.messenger.updateCard(progressRef.messageId, card);
            } else {
              const nextSent = await this.messenger?.sendInteractiveCard({ chatId, card });
              if (nextSent?.messageId) progressRef.messageId = nextSent.messageId;
            }
          },
        });
        const summary = buildBatchSummary(results);
        this.lastBatch.set(chatId, { results, calculations: pending.calculations });
        this.pendingBatch.delete(chatId);
        await this.messenger?.sendInteractiveCard({
          chatId,
          card: batchResultCard({ results, summary }),
        });
      } catch (error) {
        await this.messenger?.sendInteractiveCard({
          chatId,
          card: instructionsCard({ text: "计算失败：" + error.message }),
        });
      }
      return { code: 0 };
    }
    if (value.action === "download_batch_result") {
      const last = this.lastBatch.get(chatId);
      if (!last) {
        await this.messenger?.sendInteractiveCard({
          chatId,
          card: instructionsCard({ text: "暂无可下载的批量结果" }),
        });
        return { code: 0 };
      }
      try {
        const filePath = path.resolve("catalog/results", "batch-result-" + Date.now() + ".xlsx");
        await generateBatchResultFile({ results: last.results, filePath });
        await this.messenger?.sendFileMessage({ chatId, filePath, fileName: path.basename(filePath) });
      } catch (error) {
        await this.messenger?.sendInteractiveCard({
          chatId,
          card: instructionsCard({ text: "结果下载失败：" + error.message }),
        });
      }
      return { code: 0 };
    }
    if (value.action === "rerun_batch") {
      const last = this.lastBatch.get(chatId);
      if (!last) {
        await this.messenger?.sendInteractiveCard({
          chatId,
          card: instructionsCard({ text: "暂无可重算的批量条件" }),
        });
        return { code: 0 };
      }
      try {
        const progressRef = { messageId: "" };
        const progressState = { ok: 0, fail: 0 };
        const sent = await this.messenger?.sendInteractiveCard({
          chatId,
          card: instructionsCard({ text: "正在计算：0/" + last.calculations.length }),
        });
        progressRef.messageId = sent?.messageId || "";
        const results = await estimateBatch({
          cdpUrl: this.config.jd?.cdpUrl,
          calculations: last.calculations,
          onProgress: async ({ done, total, result }) => {
            if (result?.ok) progressState.ok += 1; else progressState.fail += 1;
            const detail = result?.ok ? ("预估人数：" + (result.count ?? "-")) : ("失败原因：" + String(result.error || "").slice(0, 80));
            const card = instructionsCard({ text: "正在计算：" + done + "/" + total + "\\n当前：" + (result?.name || "-") + "\\n成功：" + progressState.ok + "，失败：" + progressState.fail + "\\n" + detail });
            if (progressRef.messageId && this.messenger?.updateCard) {
              await this.messenger.updateCard(progressRef.messageId, card);
            } else {
              const nextSent = await this.messenger?.sendInteractiveCard({ chatId, card });
              if (nextSent?.messageId) progressRef.messageId = nextSent.messageId;
            }
          },
        });
        const summary = buildBatchSummary(results);
        this.lastBatch.set(chatId, { results, calculations: last.calculations });
        await this.messenger?.sendInteractiveCard({
          chatId,
          card: batchResultCard({ results, summary }),
        });
      } catch (error) {
        await this.messenger?.sendInteractiveCard({
          chatId,
          card: instructionsCard({ text: "重新计算失败：" + error.message }),
        });
      }
      return { code: 0 };
    }
    const downloadMatch = value.action?.match(/^download_template_([ab])_(brand|sku)$/);
    if (downloadMatch) {
      const scenario = downloadMatch[1].toUpperCase();
      const mode = downloadMatch[2];
      await this.sendBatchTemplate({ chatId, scenario, mode });
      return { code: 0 };
    }
    if (value.action === "download_template_a" || value.action === "download_template_b") {
      const scenario = value.action.endsWith("_a") ? "A" : "B";
      await this.sendBatchTemplate({ chatId, scenario, mode: "brand" });
      return { code: 0 };
    }
    if (value.action === "estimate_scenarios" || value.action === "estimate_count") {
      await this.messenger?.sendInteractiveCard({
        chatId,
        card: estimateScenarioCard({ scenarios: BUSINESS_SCENARIOS }),
      });
      return { code: 0 };
    }
    const modeMatch = value.action?.match(/^scenario_([ab])_(brand|sku)$/);
    if (modeMatch) {
      const scenario = modeMatch[1].toUpperCase();
      const mode = modeMatch[2];
      await this.messenger?.sendInteractiveCard({
        chatId,
        card: scenarioFieldCard({ scenario, mode }),
      });
      return { code: 0 };
    }
    const scenario = BUSINESS_SCENARIOS.find((item) => item.action === value.action);
    if (scenario) {
      if (scenario.key === "C") {
        await this.messenger?.sendInteractiveCard({
          chatId,
          card: behaviorSelectCard({ behaviors: C_BEHAVIORS }),
        });
        return { code: 0 };
      }
      await this.messenger?.sendInteractiveCard({
        chatId,
        card: scenarioModeCard({ scenario: scenario.key }),
      });
      return { code: 0 };
    }
    if (value.action?.startsWith("c_behavior_")) {
      const behaviorKey = value.action.slice("c_behavior_".length);
      const behavior = C_BEHAVIORS.find((item) => item.key === behaviorKey);
      if (behavior) {
        await this.messenger?.sendInteractiveCard({
          chatId,
          card: cBehaviorFieldCard({ behavior }),
        });
      }
      return { code: 0 };
    }
    if (value.action === "download_template_c") {
      try {
        const filePath = path.resolve("catalog/templates", "jd4a-batch-C-" + value.behavior + ".xlsx");
        await generateCTemplateFile({ behavior: value.behavior, filePath });
        await this.messenger?.sendFileMessage({ chatId, filePath, fileName: path.basename(filePath) });
        await this.messenger?.sendInteractiveCard({
          chatId,
          card: instructionsCard({ text: "模板已发送，请填写后回传 Excel" }),
        });
      } catch (error) {
        await this.messenger?.sendInteractiveCard({
          chatId,
          card: instructionsCard({ text: "C模板生成失败：" + error.message }),
        });
      }
      return { code: 0 };
    }
    const estimateScenario = BUSINESS_SCENARIOS.find((item) => item.estimateAction === value.action);
    if (estimateScenario) {
      await this.runEstimate({ chatId, estimateConfigPath: estimateScenario.configPath });
      return { code: 0 };
    }
    return { code: 0 };
  }
}
