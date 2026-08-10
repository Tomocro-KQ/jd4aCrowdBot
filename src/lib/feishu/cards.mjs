export function menuCard() {
  return {
    config: { wide_screen_mode: true },
    header: {
      template: "blue",
      title: { tag: "plain_text", content: "JD 4A \u6570\u574a\u5de5\u5177" },
    },
    elements: [
      {
        tag: "div",
        text: {
          tag: "lark_md",
          content:
            "**\u529f\u80fd\u8bf4\u660e**\n" +
            "\u9879\u76ee\u53ea\u8c03\u7528\u4eba\u7fa4\u8ba1\u7b97\uff0c\u4e0d\u521b\u5efa\u4eba\u7fa4\u5305\u3002\n" +
            "\u70b9\u51fb\u201c\u8ba1\u7b97\u4eba\u6570\u201d\u540e\u9009\u62e9\u573a\u666f\u3002",
        },
      },
      {
        tag: "action",
        actions: [
          {
            tag: "button",
            text: { tag: "plain_text", content: "\u8ba1\u7b97\u4eba\u6570" },
            type: "primary",
            value: { action: "estimate_scenarios" },
          },
        ],
      },
    ],
  };
}

const SCENARIO_FIELDS = {
  A_brand: [
    ["\u54c1\u724c\u540d", "MEMBER'S MARK", "\u54c1\u724c\u540d/\u7f16\u7801\u5fc5\u987b\u6210\u5bf9\uff1b\u52a8\u6001\u54c1\u724c\u4ece\u5e73\u53f0\u9009\u62e9"],
    ["\u54c1\u724c\u7f16\u7801", "958913", "\u54c1\u724c\u540d/\u7f16\u7801\u5fc5\u987b\u6210\u5bf9\uff1b\u52a8\u6001\u54c1\u724c\u4ece\u5e73\u53f0\u9009\u62e9"],
    ["\u8d2d\u4e70\u884c\u4e3a\u65f6\u95f4", "1,3,5,7,15,30,60,90,120,150,180,365", "\u76f8\u5bf9 30:1\uff1b\u7edd\u5bf9 2026-08-01~2026-08-06"],
    ["\u5e7f\u544a\u884c\u4e3a\u65f6\u95f4", "1,3,5,7,15,30,60,90,120,150,180,365", "\u76f8\u5bf9 30:1\uff1b\u7edd\u5bf9 2026-08-01~2026-08-06"],
    ["4A\u65f6\u95f4", "1,3,5,7,15,30,60,90,120,150,180,365", "\u76f8\u5bf9 30:1\uff1b\u7edd\u5bf9 2026-08-01~2026-08-06"],
    ["\u9891\u6b21", "nolimit;between", "nolimit=\u4e0d\u9650\uff1bbetween \u8303\u56f41-500"],
    ["\u5546\u54c1\u4ef7\u683c", "nolimit;dealBetween;between", "nolimit=\u4e0d\u9650\uff1bdealBetween=\u6210\u4ea4\u4ef7\uff1bbetween=\u4eac\u4e1c\u4ef7 0.01-99999"],
    ["\u65b0/\u8001\u5ba2", "nolimit;new;old", "\u65b0\u5ba2\u7ec6\u5206 historyNew/365New/180New"],
    ["\u8bd5\u7528", "0;1", "0=\u6392\u9664\uff0c1=\u5305\u542b"],
    ["\u6a21\u578b", "all;self;pop", "all=\u5168\u90e8\uff0cself=\u81ea\u8425\uff0cpop=POP"],
    ["\u7ef4\u5ea6", "1,2,3,4,5,6,7,12,13", "1=\u54c1\u724c\u6574\u4f53\uff0c2=\u54c1\u724c\u00d7\u4e09\u7ea7\u7c7b\u76ee\uff0c3=\u7c7b\u76ee\uff0c4=\u5e97\u94fa\u5185\u5546\u54c1\uff0c5=SKU\uff0c6=\u5e97\u94fa\uff0c7=\u5173\u952e\u8bcd\u00d7\u4e09\u7ea7\u7c7b\u76ee\uff0c12=\u7c7b\u76ee\u00d7\u5546\u54c1\u6807\u7b7e\uff0c13=\u5e97\u94fa\u00d7\u4e09\u7ea7\u7c7b\u76ee"],
    ["\u5e7f\u544a\u7ebf\u540d", "\u641c\u7d22\u5feb\u8f66-\u666e\u901a\u8ba1\u5212", "\u540d\u79f0/\u7f16\u7801\u5fc5\u987b\u6210\u5bf9\uff1b\u5e7f\u544a\u7ebf\u4ece\u5e73\u53f0\u52a8\u6001\u83b7\u53d6"],
    ["\u5e7f\u544a\u7ebf\u7f16\u7801", "80010020", "\u540d\u79f0/\u7f16\u7801\u5fc5\u987b\u6210\u5bf9\uff1b\u5e7f\u544a\u7ebf\u4ece\u5e73\u53f0\u52a8\u6001\u83b7\u53d6"],
    ["\u5e7f\u544a\u7c7b\u578b", "impression;click", "impression=\u66dd\u5149\uff0cclick=\u70b9\u51fb"],
    ["4A\u54c1\u724c\u540d", "Member's Mark", "4A\u54c1\u724c\u540d/\u7f16\u7801\u5fc5\u987b\u6210\u5bf9"],
    ["4A\u54c1\u724c\u7f16\u7801", "129622", "4A\u54c1\u724c\u540d/\u7f16\u7801\u5fc5\u987b\u6210\u5bf9"],
    ["4A\u7c7b\u76ee", "all", "all=\u5168\u90e8\uff1b\u7c7b\u76ee\u52a8\u6001\u4ece\u5e73\u53f0\u83b7\u53d6"],
    ["4A\u72b6\u6001", "aware;appeal;act;advocate", "aware=\u8ba4\u77e5\uff0cappeal=\u5438\u5f15\uff0cact=\u884c\u52a8\uff0cadvocate=\u62e5\u62a4"]
  ],
  A_sku: [
    ["SKU", "\u5fc5\u586b", "\u586b\u5e73\u53f0 SKU\uff1b\u884c\u4e3a\u6761\u4ef6\u6309 SKU \u8ba1\u7b97"],
    ["\u8d2d\u4e70\u884c\u4e3a\u65f6\u95f4", "1,3,5,7,15,30,60,90,120,150,180,365", "\u76f8\u5bf9 30:1\uff1b\u7edd\u5bf9 2026-08-01~2026-08-06"],
    ["\u5e7f\u544a\u884c\u4e3a\u65f6\u95f4", "1,3,5,7,15,30,60,90,120,150,180,365", "\u76f8\u5bf9 30:1\uff1b\u7edd\u5bf9 2026-08-01~2026-08-06"],
    ["4A\u65f6\u95f4", "1,3,5,7,15,30,60,90,120,150,180,365", "\u76f8\u5bf9 30:1\uff1b\u7edd\u5bf9 2026-08-01~2026-08-06"],
    ["\u9891\u6b21", "nolimit;between", "nolimit=\u4e0d\u9650\uff1bbetween \u8303\u56f41-500"],
    ["\u5546\u54c1\u4ef7\u683c", "nolimit;dealBetween;between", "nolimit=\u4e0d\u9650\uff1bdealBetween=\u6210\u4ea4\u4ef7\uff1bbetween=\u4eac\u4e1c\u4ef7 0.01-99999"],
    ["\u65b0/\u8001\u5ba2", "nolimit;new;old", "\u65b0\u5ba2\u7ec6\u5206 historyNew/365New/180New"],
    ["\u8bd5\u7528", "0;1", "0=\u6392\u9664\uff0c1=\u5305\u542b"],
    ["\u6a21\u578b", "all;self;pop", "all=\u5168\u90e8\uff0cself=\u81ea\u8425\uff0cpop=POP"],
    ["\u5e7f\u544a\u7ebf\u540d", "\u641c\u7d22\u5feb\u8f66-\u666e\u901a\u8ba1\u5212", "\u540d\u79f0/\u7f16\u7801\u5fc5\u987b\u6210\u5bf9\uff1b\u5e7f\u544a\u7ebf\u4ece\u5e73\u53f0\u52a8\u6001\u83b7\u53d6"],
    ["\u5e7f\u544a\u7ebf\u7f16\u7801", "80010020", "\u540d\u79f0/\u7f16\u7801\u5fc5\u987b\u6210\u5bf9\uff1b\u5e7f\u544a\u7ebf\u4ece\u5e73\u53f0\u52a8\u6001\u83b7\u53d6"],
    ["\u5e7f\u544a\u7c7b\u578b", "impression;click", "impression=\u66dd\u5149\uff0cclick=\u70b9\u51fb"],
    ["4A\u54c1\u724c\u540d", "Member's Mark", "4A\u54c1\u724c\u540d/\u7f16\u7801\u5fc5\u987b\u6210\u5bf9"],
    ["4A\u54c1\u724c\u7f16\u7801", "129622", "4A\u54c1\u724c\u540d/\u7f16\u7801\u5fc5\u987b\u6210\u5bf9"],
    ["4A\u7c7b\u76ee", "all", "all=\u5168\u90e8\uff1b\u7c7b\u76ee\u52a8\u6001\u4ece\u5e73\u53f0\u83b7\u53d6"],
    ["4A\u72b6\u6001", "aware;appeal;act;advocate", "aware=\u8ba4\u77e5\uff0cappeal=\u5438\u5f15\uff0cact=\u884c\u52a8\uff0cadvocate=\u62e5\u62a4"]
  ],
  B_brand: [
    ["\u54c1\u724c\u540d", "MEMBER'S MARK", "\u54c1\u724c\u540d/\u7f16\u7801\u5fc5\u987b\u6210\u5bf9\uff1b\u52a8\u6001\u54c1\u724c\u4ece\u5e73\u53f0\u9009\u62e9"],
    ["\u54c1\u724c\u7f16\u7801", "958913", "\u54c1\u724c\u540d/\u7f16\u7801\u5fc5\u987b\u6210\u5bf9\uff1b\u52a8\u6001\u54c1\u724c\u4ece\u5e73\u53f0\u9009\u62e9"],
    ["\u6d4f\u89c8\u884c\u4e3a\u65f6\u95f4", "1,3,5,7,15,30,60,90,120,150,180,365", "\u76f8\u5bf9 30:1\uff1b\u7edd\u5bf9 2026-08-01~2026-08-06"],
    ["\u5e7f\u544a\u884c\u4e3a\u65f6\u95f4", "1,3,5,7,15,30,60,90,120,150,180,365", "\u76f8\u5bf9 30:1\uff1b\u7edd\u5bf9 2026-08-01~2026-08-06"],
    ["\u9891\u6b21", "nolimit;between", "nolimit=\u4e0d\u9650\uff1bbetween \u8303\u56f41-500"],
    ["\u5546\u54c1\u4ef7\u683c", "nolimit;between", "nolimit=\u4e0d\u9650\uff1bbetween=\u4eac\u4e1c\u4ef7 0.01-99999"],
    ["\u6a21\u578b", "all;self;pop", "all=\u5168\u90e8\uff0cself=\u81ea\u8425\uff0cpop=POP"],
    ["\u7ef4\u5ea6", "1,2,3,4,5,6,7,12,13", "1=\u54c1\u724c\u6574\u4f53\uff0c2=\u54c1\u724c\u00d7\u4e09\u7ea7\u7c7b\u76ee\uff0c3=\u7c7b\u76ee\uff0c4=\u5e97\u94fa\u5185\u5546\u54c1\uff0c5=SKU\uff0c6=\u5e97\u94fa\uff0c7=\u5173\u952e\u8bcd\u00d7\u4e09\u7ea7\u7c7b\u76ee\uff0c12=\u7c7b\u76ee\u00d7\u5546\u54c1\u6807\u7b7e\uff0c13=\u5e97\u94fa\u00d7\u4e09\u7ea7\u7c7b\u76ee"],
    ["\u5e7f\u544a\u7ebf\u540d", "\u641c\u7d22\u5feb\u8f66-\u666e\u901a\u8ba1\u5212", "\u540d\u79f0/\u7f16\u7801\u5fc5\u987b\u6210\u5bf9\uff1b\u5e7f\u544a\u7ebf\u4ece\u5e73\u53f0\u52a8\u6001\u83b7\u53d6"],
    ["\u5e7f\u544a\u7ebf\u7f16\u7801", "80010020", "\u540d\u79f0/\u7f16\u7801\u5fc5\u987b\u6210\u5bf9\uff1b\u5e7f\u544a\u7ebf\u4ece\u5e73\u53f0\u52a8\u6001\u83b7\u53d6"],
    ["\u5e7f\u544a\u7c7b\u578b", "impression;click", "impression=\u66dd\u5149\uff0cclick=\u70b9\u51fb"]
  ],
  B_sku: [
    ["SKU", "\u5fc5\u586b", "\u586b\u5e73\u53f0 SKU\uff1b\u884c\u4e3a\u6761\u4ef6\u6309 SKU \u8ba1\u7b97"],
    ["\u6d4f\u89c8\u884c\u4e3a\u65f6\u95f4", "1,3,5,7,15,30,60,90,120,150,180,365", "\u76f8\u5bf9 30:1\uff1b\u7edd\u5bf9 2026-08-01~2026-08-06"],
    ["\u5e7f\u544a\u884c\u4e3a\u65f6\u95f4", "1,3,5,7,15,30,60,90,120,150,180,365", "\u76f8\u5bf9 30:1\uff1b\u7edd\u5bf9 2026-08-01~2026-08-06"],
    ["\u9891\u6b21", "nolimit;between", "nolimit=\u4e0d\u9650\uff1bbetween \u8303\u56f41-500"],
    ["\u5546\u54c1\u4ef7\u683c", "nolimit;between", "nolimit=\u4e0d\u9650\uff1bbetween=\u4eac\u4e1c\u4ef7 0.01-99999"],
    ["\u6a21\u578b", "all;self;pop", "all=\u5168\u90e8\uff0cself=\u81ea\u8425\uff0cpop=POP"],
    ["\u5e7f\u544a\u7ebf\u540d", "\u641c\u7d22\u5feb\u8f66-\u666e\u901a\u8ba1\u5212", "\u540d\u79f0/\u7f16\u7801\u5fc5\u987b\u6210\u5bf9\uff1b\u5e7f\u544a\u7ebf\u4ece\u5e73\u53f0\u52a8\u6001\u83b7\u53d6"],
    ["\u5e7f\u544a\u7ebf\u7f16\u7801", "80010020", "\u540d\u79f0/\u7f16\u7801\u5fc5\u987b\u6210\u5bf9\uff1b\u5e7f\u544a\u7ebf\u4ece\u5e73\u53f0\u52a8\u6001\u83b7\u53d6"],
    ["\u5e7f\u544a\u7c7b\u578b", "impression;click", "impression=\u66dd\u5149\uff0cclick=\u70b9\u51fb"]
  ]
};

export function estimateScenarioCard({ scenarios }) {
  const actions = (scenarios || []).map((scenario) => ({
    tag: "button",
    text: { tag: "plain_text", content: scenario.label },
    type: "primary",
    value: { action: scenario.action },
  }));
  return {
    config: { wide_screen_mode: true },
    header: {
      template: "blue",
      title: { tag: "plain_text", content: "\u9009\u62e9\u573a\u666f" },
    },
    elements: [
      {
        tag: "div",
        text: { tag: "lark_md", content: "\u9009\u62e9\u8981\u67e5\u770b\u548c\u8ba1\u7b97\u7684\u4eba\u7fa4\u573a\u666f" },
      },
      {
        tag: "action",
        actions,
      },
    ],
  };
}
export function scenarioModeCard({ scenario }) {
  const lower = String(scenario).toLowerCase();
  return {
    config: { wide_screen_mode: true },
    header: {
      template: "blue",
      title: { tag: "plain_text", content: scenario + "\u573a\u666f\u6a21\u5f0f" },
    },
    elements: [
      {
        tag: "div",
        text: { tag: "lark_md", content: "\u9009\u62e9\u54c1\u724c\u6a21\u5f0f\u6216 SKU \u6a21\u5f0f\uff0c\u4e24\u79cd\u6a21\u5f0f\u4e92\u65a5" },
      },
      {
        tag: "action",
        actions: [
          { tag: "button", text: { tag: "plain_text", content: "\u54c1\u724c\u6a21\u5f0f" }, type: "default", value: { action: "scenario_" + lower + "_brand" } },
          { tag: "button", text: { tag: "plain_text", content: "SKU \u6a21\u5f0f" }, type: "primary", value: { action: "scenario_" + lower + "_sku" } }
        ],
      },
    ],
  };
}

export function scenarioFieldCard({ scenario, mode = "brand" }) {
  const key = scenario + "_" + mode;
  const rows = SCENARIO_FIELDS[key] || [];
  const modeLabel = mode === "sku" ? "SKU\u6a21\u5f0f" : "\u54c1\u724c\u6a21\u5f0f";
  const tableRows = rows.map((row) => ({
    field: row[0],
    options: row[1],
    explanation: row[2]
  }));
  return {
    schema: "2.0",
    config: { wide_screen_mode: true },
    header: {
      template: "blue",
      title: { tag: "plain_text", content: scenario + "\u573a\u666f " + modeLabel + "\u89c4\u5219" },
    },
    body: {
      elements: [
        {
          tag: "table",
          page_size: 10,
          row_height: "auto",
          freeze_first_column: true,
          header_style: {
            text_align: "left",
            text_size: "normal",
            background_style: "none",
            text_color: "grey",
            bold: true,
            lines: 1
          },
          columns: [
            { name: "field", display_name: "\u5b57\u6bb5", data_type: "text", width: "auto" },
            { name: "options", display_name: "\u53ef\u9009\u503c", data_type: "text", width: "auto" },
            { name: "explanation", display_name: "\u53ef\u9009\u503c\u8bf4\u660e", data_type: "text", width: "auto" }
          ],
          rows: tableRows
        },
        {
          tag: "button",
          text: { tag: "plain_text", content: "\u4e0b\u8f7d" + scenario + modeLabel + "\u6a21\u677f" },
          type: "primary",
          behaviors: [
            { type: "callback", value: { action: "download_template_" + String(scenario).toLowerCase() + "_" + mode } }
          ]
        },
        {
          tag: "button",
          text: { tag: "plain_text", content: "\u4e0b\u8f7d\u53ef\u9009\u503c\u5b57\u5178" },
          type: "default",
          behaviors: [
            { type: "callback", value: { action: "download_dictionary" } }
          ]
        }
      ]
    }
  };
}
export function batchParseCard({ calculations }) {
  const rows = (calculations || []).map((item, index) => ({
    name: item.name || "\u7b2c" + (index + 1) + "\u884c",
    scenario: (item.scenario || "-") + (item.mode ? "/" + (item.mode === "sku" ? "SKU" : "\u54c1\u724c") : ""),
    status: "\u5f85\u8ba1\u7b97"
  }));
  return {
    schema: "2.0",
    config: { wide_screen_mode: true },
    header: {
      template: "blue",
      title: { tag: "plain_text", content: "\u89e3\u6790\u5b8c\u6210" },
    },
    body: {
      elements: [
        {
          tag: "markdown",
          content: "\u5df2\u89e3\u6790 " + (calculations || []).length + " \u6761\u6761\u4ef6\uff0c\u8bf7\u786e\u8ba4\u540e\u5f00\u59cb\u8ba1\u7b97"
        },
        {
          tag: "table",
          page_size: 10,
          row_height: "auto",
          freeze_first_column: true,
          header_style: {
            text_align: "left",
            text_size: "normal",
            background_style: "none",
            text_color: "grey",
            bold: true,
            lines: 1
          },
          columns: [
            { name: "name", display_name: "\u6761\u4ef6\u540d", data_type: "text", width: "auto" },
            { name: "scenario", display_name: "\u573a\u666f", data_type: "text", width: "auto" },
            { name: "status", display_name: "\u72b6\u6001", data_type: "text", width: "auto" }
          ],
          rows
        },
        {
          tag: "button",
          text: { tag: "plain_text", content: "\u5f00\u59cb\u8ba1\u7b97" },
          type: "primary",
          behaviors: [{ type: "callback", value: { action: "start_batch_calculation" } }]
        }
      ]
    }
  };
}

export function batchResultCard({ results, summary }) {
  const rows = (results || []).map((row, index) => ({
    name: row.name || "\u7b2c" + (index + 1) + "\u884c",
    count: row.ok && row.count !== null && row.count !== undefined ? Number(row.count).toLocaleString("zh-CN") : "-",
    status: row.ok ? "\u6210\u529f" : (String(row.error || "").includes("\u64cd\u4f5c\u9891\u7e41") ? "\u5e73\u53f0\u9650\u6d41\uff0c\u8bf7\u7a0d\u540e\u91cd\u8bd5" : ("\u5931\u8d25\uff1a" + (row.error || "unknown")))
  }));
  return {
    schema: "2.0",
    config: { wide_screen_mode: true },
    header: {
      template: summary?.ok ? "green" : "orange",
      title: { tag: "plain_text", content: "\u6279\u91cf\u8ba1\u7b97\u7ed3\u679c" },
    },
    body: {
      elements: [
        { tag: "markdown", content: summary?.text || "" },
        {
          tag: "table",
          page_size: 10,
          row_height: "auto",
          freeze_first_column: true,
          header_style: {
            text_align: "left",
            text_size: "normal",
            background_style: "none",
            text_color: "grey",
            bold: true,
            lines: 1
          },
          columns: [
            { name: "name", display_name: "\u6761\u4ef6\u540d", data_type: "text", width: "auto" },
            { name: "count", display_name: "\u9884\u4f30\u4eba\u6570", data_type: "text", width: "auto" },
            { name: "status", display_name: "\u72b6\u6001", data_type: "text", width: "auto" }
          ],
          rows
        },
        {
          tag: "button",
          text: { tag: "plain_text", content: "\u4e0b\u8f7d\u7ed3\u679c Excel" },
          type: "primary",
          behaviors: [{ type: "callback", value: { action: "download_batch_result" } }]
        },
        {
          tag: "button",
          text: { tag: "plain_text", content: "\u91cd\u65b0\u8ba1\u7b97" },
          behaviors: [{ type: "callback", value: { action: "rerun_batch" } }]
        }
      ]
    }
  };
}

export function behaviorSelectCard({ behaviors }) {
  const actions = (behaviors || []).map((behavior) => ({
    tag: "button",
    text: { tag: "plain_text", content: behavior.label },
    type: "default",
    value: { action: "c_behavior_" + behavior.key }
  }));
  return {
    config: { wide_screen_mode: true },
    header: {
      template: "blue",
      title: { tag: "plain_text", content: "\u9009\u62e9C\u884c\u4e3a" },
    },
    elements: [
      { tag: "div", text: { tag: "lark_md", content: "\u9009\u62e9\u8981\u8ba1\u7b97\u7684\u5355\u4e2a\u884c\u4e3a" } },
      { tag: "action", actions }
    ],
  };
}

export function cBehaviorFieldCard({ behavior }) {
  const rows = [
    { field: "\u884c\u4e3a", options: behavior.label || "-", explanation: "\u5df2\u56fa\u5b9a\uff0c\u4e0d\u9700\u8981\u586b" },
    { field: "SKU", options: "\u5fc5\u586b", explanation: "\u586b\u5e73\u53f0 SKU" },
    { field: "\u7edd\u5bf9\u65f6\u95f4", options: "2026-08-01~2026-08-06", explanation: "\u53ea\u652f\u6301\u7edd\u5bf9\u65e5\u671f\uff0c\u683c\u5f0f\u4e3a\u5f00\u59cb~\u7ed3\u675f" },
    { field: "\u5176\u4ed6\u5b57\u6bb5", options: "\u9ed8\u8ba4\u503c", explanation: "\u9891\u6b21\u3001\u4ef7\u683c\u3001\u7ef4\u5ea6\u7b49\u4f7f\u7528\u9ed8\u8ba4\u503c" }
  ];
  return {
    schema: "2.0",
    config: { wide_screen_mode: true },
    header: { template: "blue", title: { tag: "plain_text", content: "C\u573a\u666f\u89c4\u5219" } },
    body: {
      elements: [
        {
          tag: "table",
          page_size: 10,
          row_height: "auto",
          freeze_first_column: true,
          header_style: { text_align: "left", text_size: "normal", background_style: "none", text_color: "grey", bold: true, lines: 1 },
          columns: [
            { name: "field", display_name: "\u5b57\u6bb5", data_type: "text", width: "auto" },
            { name: "options", display_name: "\u53ef\u9009\u503c", data_type: "text", width: "auto" },
            { name: "explanation", display_name: "\u53ef\u9009\u503c\u8bf4\u660e", data_type: "text", width: "auto" }
          ],
          rows
        },
        {
          tag: "button",
          text: { tag: "plain_text", content: "\u4e0b\u8f7dC\u6a21\u677f" },
          type: "primary",
          behaviors: [{ type: "callback", value: { action: "download_template_c", behavior: behavior.key } }]
        }
      ]
    }
  };
}

export function instructionsCard({ text }) {
  return {
    config: { wide_screen_mode: true },
    header: {
      template: "blue",
      title: { tag: "plain_text", content: "\u63d0\u793a" },
    },
    elements: [
      {
        tag: "div",
        text: { tag: "lark_md", content: text },
      },
    ],
  };
}

export function estimateResultCard({ ok, text }) {
  return {
    config: { wide_screen_mode: true },
    header: {
      template: ok ? "green" : "red",
      title: { tag: "plain_text", content: ok ? "\u8ba1\u7b97\u6210\u529f" : "\u8ba1\u7b97\u5931\u8d25" },
    },
    elements: [
      {
        tag: "div",
        text: { tag: "lark_md", content: text },
      },
    ],
  };
}
