#!/usr/bin/env node

import { runDoctor } from "./commands/jd/doctor.mjs";
import { runEstimate } from "./commands/jd/estimate.mjs";
import { runBatchTemplate } from "./commands/jd/batch-template.mjs";
import { runList } from "./commands/jd/list.mjs";
import { runCount } from "./commands/jd/count.mjs";
import { runLarkBot } from "./commands/feishu/lark-bot.mjs";

function parseArgs(argv) {
  const [command = "help", ...rest] = argv;
  const options = {};
  for (let i = 0; i < rest.length; i += 1) {
    const token = rest[i];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    const next = rest[i + 1];
    if (!next || next.startsWith("--")) {
      options[key] = true;
    } else {
      options[key] = next;
      i += 1;
    }
  }
  return { command, options };
}

function printUsage() {
  console.log(`Usage:
  jd4a doctor
  jd4a list
  jd4a count --name test
  jd4a estimate --config examples/jd/estimate.complex.example.json
  jd4a batch-template
  jd4a lark-bot --config examples/feishu/bot.config.example.json
`);
}

async function main() {
  const { command, options } = parseArgs(process.argv.slice(2));
  if (command === "doctor") {
    await runDoctor(options);
  } else if (command === "list") {
    await runList(options);
  } else if (command === "count") {
    await runCount(options);
  } else if (command === "batch-template") {
    await runBatchTemplate(options);
  } else if (command === "estimate") {
    await runEstimate(options);
  } else if (command === "lark-bot") {
    await runLarkBot(options);
  } else {
    printUsage();
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack || error.message : String(error));
  process.exitCode = 1;
});
