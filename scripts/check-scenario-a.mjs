import { FeishuService } from "../src/lib/feishu/service.mjs";
const service = new FeishuService({ jd: { cdpUrl: "http://127.0.0.1:9222" } });
service.setMessenger({
  sendInteractiveCard: async ({ card }) => {
    const rows = card.body?.elements?.[0]?.rows || card.elements?.[0]?.rows || [];
    console.log("CARD_HEADER=" + JSON.stringify(card.header?.title?.content));
    console.log("FIELDS=" + rows.map((r) => r.field || r[0]).join(","));
    console.log("BUTTONS=" + (card.body?.elements || card.elements || []).filter((x) => x.tag === "button").map((x) => x.behaviors?.[0]?.value?.action || x.value?.action).join(","));
  },
  sendFileMessage: async () => {},
});
await service.handleCardAction({ event: { action: { value: { action: "scenario_a" } }, context: { open_chat_id: "oc_test" } } });