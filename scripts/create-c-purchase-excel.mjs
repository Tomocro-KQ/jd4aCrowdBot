import fs from "node:fs";
import * as XLSX from "xlsx";
import { generateCTemplateFile, parseBatchTemplateBuffer } from "../src/lib/jd/batch-template.mjs";

const skus = [
  "10125081041914","10127054621223","10128652143975","10100882784800","10075487175672","10128650212419",
  "10091916135702","10110082782624",
  "10034854854853","10093137107795","10112127352215","10126471585216","10025478271228","10034846570657","10034844740954","10130616125969","10131994685447","10109353316525",
  "10089336386505",
  "10089336966830",
  "10127300914222","10128840255581","10131995457068",
  "10124120381277","10126945110388","10125963215916",
  "10128442125391","10125079680397",
  "10129508901844",
  "10034550045653",
  "10128437142694","10128451971252","10128452635045","10127957543188","10124112637618","10128605982313","10126278419969",
  "10025238670204",
  "10128447325985","10128458561733","10128456667509","10128455478742","10128605195319","10127303772697","10126942734409","10127956767005",
  "10130824231381","10094896674163",
  "10059570638553",
  "10128374571350","10126445854202","10128439783137"
];
const filePath = "catalog/templates/C-purchase-20241213-20241225.xlsx";
await generateCTemplateFile({ behavior: "purchase", filePath });
const wb = XLSX.read(fs.readFileSync(filePath), { type: "buffer" });
const ws = wb.Sheets["C\u6279\u91cf"];
const rows = skus.map((sku, i) => ["C_" + sku, "purchase", sku, "2024-12-13~2024-12-25"]);
XLSX.utils.sheet_add_aoa(ws, rows, { origin: "A3" });
ws["!ref"] = "A1:D" + (2 + rows.length);
XLSX.writeFile(wb, filePath);
const { calculations } = await parseBatchTemplateBuffer(fs.readFileSync(filePath));
console.log("FILE=" + filePath);
console.log("SKUS=" + skus.length);
console.log("PARSED_ROWS=" + calculations.length);
console.log("FIRST=" + calculations[0]?.name + " sku=" + calculations[0]?.condition[0]?.skuCode + " start=" + calculations[0]?.condition[0]?.startDate + " end=" + calculations[0]?.condition[0]?.endDate);