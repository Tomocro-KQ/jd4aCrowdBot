import fs from "node:fs";
const labels = JSON.parse(fs.readFileSync("catalog/labels/all-labels.json", "utf8"));
const hits = labels.filter((l) => l.entityType === "behaviorV2" || l.entityType === "rtbehaviorV2" || ["preSaleBehavior","tryOutBehavior","coupon","shopLive"].includes(l.entityType));
const out = hits.map((l) => ({ labelId: l.labelId, name: l.name, code: l.code, entityType: l.entityType, themePathName: l.themePathName }));
console.log(JSON.stringify(out, null, 2));