# jd4a

JD 4A 数坊取数的精简 npm 包，基于 lark-cli 在飞书中使用，通过 Chrome CDP 复用已登录账号。

当前只做“人群计算”，不创建人群包。

## 已实现

- CLI 计算人数：node src/cli.mjs estimate --config examples/jd/estimate.complex.example.json
- 多标签交/并/差条件生成
- 飞书主菜单只保留“计算人数”
- A/B 场景支持品牌模式和 SKU 模式；SKU 模式下购买/浏览行为按 SKU 计算，广告行为保持原维度
- 调用 POST /easyqr/api/unilabel/crowd/estimateCount，并在 CDP 会话拦截 create/update
- 已验证条件返回预估人数

## 已验证

- 性别_new=女 交 学历_new=博士 -> 535208
- 年龄_new(26~30岁) 交 职业_new(金融从业者) 并 学历_new(博士) -> 1741298

## 命令

可运行文件夹解压后直接在本文件夹执行；如果是源码包，进入解压后的 package 文件夹执行。Windows 用户也可以直接双击 启动JD4A.bat 启动 Chrome 并打开 JD 4A。
如果从旧版本升级，先执行 `pm2 delete jd4a-bot` 再 `npm start`，避免启动到旧项目路径。
不要在多台电脑同时使用同一份 `.env` 启动，可能互相抢占飞书长连接。

npm run start-chrome
npm start
npm run logs
node src/cli.mjs doctor
node src/cli.mjs estimate --config examples/jd/estimate.complex.example.json
node src/cli.mjs lark-bot --config examples/feishu/bot.config.sdk.example.json
