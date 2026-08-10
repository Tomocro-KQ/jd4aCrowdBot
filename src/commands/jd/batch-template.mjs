import path from "node:path";
import { generateBatchTemplateFile } from "../../lib/jd/batch-template.mjs";

export async function runBatchTemplate(options = {}) {
  const filePath = path.resolve(options.output || "catalog/templates/jd4a-batch-template.xlsx");
  const resolved = await generateBatchTemplateFile({ filePath, scenario: options.scenario || "A", mode: options.mode || "brand" });
  console.log(resolved);
}
