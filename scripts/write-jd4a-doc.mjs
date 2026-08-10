import fs from "node:fs";
const content = `<title>JD4A京东数坊人群自动计算工具安装与使用</title>

<callout emoji="💡" background-color="light-blue">
  <p>JD4A 数坊取数工具只计算人群人数，不创建人群包，不调用 create/update。所有计算统一走 estimateCount，并通过 Chrome CDP 复用已登录账号。</p>
</callout>

<h1>项目定位</h1>
<p>本项目用于在飞书里完成 JD 4A 数坊的人群人数计算。用户选择场景，下载 Excel 模板，填写 SKU 和绝对时间，上传后批量计算预估人数。</p>
<p>核心原则：只取数，不建包，避免平台建包成本。</p>

<hr/>

<h1>环境依赖</h1>
<table>
  <thead>
    <tr><th background-color="light-gray">依赖</th><th background-color="light-gray">说明</th></tr>
  </thead>
  <tbody>
    <tr><td>Node.js LTS</td><td>运行项目</td></tr>
    <tr><td>Chrome</td><td>通过 CDP 端口 9222 连接</td></tr>
    <tr><td>JD 4A 账号</td><td>需在 Chrome 中登录</td></tr>
    <tr><td>飞书应用</td><td>提供 bot 和长连接</td></tr>
    <tr><td>lark-cli</td><td>项目内 node_modules/.bin/lark-cli.cmd</td></tr>
    <tr><td>pm2</td><td>项目内 node_modules/.bin/pm2</td></tr>
    <tr><td>xlsx</td><td>Excel 生成与解析</td></tr>
    <tr><td>@larksuiteoapi/node-sdk</td><td>飞书长连接、发消息、更新卡片</td></tr>
  </tbody>
</table>

<hr/>

<h1>安装步骤</h1>
<h2>1. 安装 Node.js</h2>
<p>拿到 <code>jd4a-0.2.0.tgz</code> 后，先放到要运行项目的目录，例如 <code>C:&#92;Users&#92;&lt;用户名&gt;&#92;Desktop&#92;jd4a</code>，实际路径以你的电脑为准。</p>
<pre lang="bash" caption="解压安装包"><code>cd /d C:&#92;Users&#92;&lt;用户名&gt;&#92;Desktop&#92;jd4a
tar -xzf jd4a-0.2.0.tgz
cd package
dir</code></pre>
<p>确认能看到 <code>package.json</code> 后，再进行下面的 Node.js 安装。</p>
<p>从 https://nodejs.org 下载 LTS 版本并安装。</p>
<p>验证：cmd 里执行 node -v，能看到版本号即成功。</p>

<h2>2. 安装项目依赖</h2>
<pre lang="bash" caption="安装依赖"><code>npm install</code></pre>

<h2>3. 配置飞书应用</h2>
<p>在飞书开放平台创建企业自建应用，开启机器人能力，开启长连接事件和卡片回传交互。</p>

<hr/>

<h1>配置 .env</h1>
<p>在项目根目录创建 .env 文件，参考 .env.example：</p>
<pre lang="bash" caption=".env"><code>FEISHU_APP_ID=你的AppID
FEISHU_APP_SECRET=你的AppSecret
FEISHU_CALLBACK_TOKEN=你的回调校验Token
CDP_URL=http://127.0.0.1:9222</code></pre>
<p>注意：真实 .env 不要打包给他人，里面包含飞书凭据。</p>

<hr/>

<h1>启动 Chrome</h1>
<p>先关闭所有 Chrome 窗口，再以调试端口启动。Chrome 默认路径一般是 <code>C:&#92;Program Files&#92;Google&#92;Chrome&#92;Application&#92;chrome.exe</code>；如果找不到，右键 Chrome 快捷方式，选择“打开文件所在位置”，用实际的 <code>chrome.exe</code> 路径替换。</p>
<pre lang="bash" caption="启动 Chrome（路径按实际电脑修改）"><code>"C:&#92;Program Files&#92;Google&#92;Chrome&#92;Application&#92;chrome.exe" --remote-debugging-port=9222 --user-data-dir="D:&#92;jd4a-chrome-profile"</code></pre><p>如果默认路径不可用，也可以使用 <code>C:&#92;Users&#92;&lt;用户名&gt;&#92;AppData&#92;Local&#92;Google&#92;Chrome&#92;Application&#92;chrome.exe</code>。</p><p><code>--user-data-dir</code> 是 Chrome 专用数据目录，可以改成任意可写路径；换目录后需要重新登录一次 JD 4A。</p>
<p>然后打开 https://4a.jd.com/datamill/common/noticeOuter.html 并登录 JD 4A，保持浏览器窗口打开。</p>

<hr/>

<h1>启动服务</h1>
<pre lang="bash" caption="启动"><code>npm start</code></pre>
<p>查看状态和日志：</p>
<pre lang="bash" caption="常用命令"><code>npm run logs
npm run restart</code></pre>

<hr/>

<h1>飞书功能说明</h1>
<h2>主菜单</h2>
<p>向机器人发送「菜单」，进入场景卡。</p>

<h2>A 场景</h2>
<p>购买行为 + 广告行为 + 4A分布。</p>

<h2>B 场景</h2>
<p>浏览行为 + 广告行为。</p>

<h2>C 场景</h2>
<p>单行为计算，支持：购买、浏览、加购、关注、搜索、好评、分享、咨询、广告行为。</p>
<p>C 场景用户只需要填写 SKU 和绝对时间，其他字段使用默认值。</p>

<hr/>

<h1>Excel 批量计算流程</h1>
<ol>
  <li>点击「下载模板」，获取 A/B/C 模板。</li>
  <li>填写条件名、SKU、绝对时间等字段。</li>
  <li>将 Excel 发回飞书。</li>
  <li>机器人解析 Excel，显示解析卡。</li>
  <li>点击「开始计算」。</li>
  <li>机器人显示单张进度卡，每完成一条刷新一次。</li>
  <li>计算完成后显示结果卡，可下载结果 Excel 或重新计算。</li>
</ol>

<h2>Excel 填写规则</h2>
<table>
  <thead>
    <tr><th background-color="light-gray">字段</th><th background-color="light-gray">规则</th></tr>
  </thead>
  <tbody>
    <tr><td>条件名</td><td>留空自动生成</td></tr>
    <tr><td>SKU</td><td>填平台有效 SKU</td></tr>
    <tr><td>绝对时间</td><td>格式 2024-12-13~2024-12-25</td></tr>
    <tr><td>频次</td><td>nolimit 或 between:1,3</td></tr>
    <tr><td>价格</td><td>nolimit、between:1,100 或 dealBetween:1,100</td></tr>
    <tr><td>广告类型</td><td>impression 或 click</td></tr>
    <tr><td>4A状态</td><td>aware、appeal、act、advocate</td></tr>
  </tbody>
</table>

<hr/>

<h1>字段字典</h1>
<p>规则卡支持下载「可选值字典」，字典会实时从平台获取当前账号可用的品牌、广告线和4A类目。</p>
<p>关键限制：新/老客 new/old 当前不支持人数预估，应使用 nolimit。</p>

<hr/>

<h1>限流与故障排查</h1>
<h2>平台限流</h2>
<p>estimateCount 有账号级频控。程序已加入限流冷却，触发后请等待后点「重新计算」。</p>

<h2>飞书不回复</h2>
<table>
  <thead>
    <tr><th background-color="light-gray">问题</th><th background-color="light-gray">处理</th></tr>
  </thead>
  <tbody>
    <tr><td>Chrome 未启动</td><td>用 9222 端口启动并登录 JD 4A</td></tr>
    <tr><td>CDP 连接失败</td><td>检查端口和 .env 的 CDP_URL</td></tr>
    <tr><td>文件上传无反应</td><td>确认飞书长连接正常，重启服务</td></tr>
    <tr><td>Excel 时间变成日期</td><td>把时间列设为文本，或填绝对日期格式</td></tr>
    <tr><td>品牌越权</td><td>使用动态字典里的当前账号权限内品牌</td></tr>
    <tr><td>人数为 0</td><td>平台按当前条件估算为 0，需更换品牌、时间或4A状态</td></tr>
  </tbody>
</table>

<hr/>

<h1>打包发布</h1>
<p>可以使用 npm pack 生成 tgz 包。包内不包含真实 .env、node_modules、调试脚本和临时文件。</p>
<pre lang="bash" caption="打包"><code>npm pack</code></pre>
`;
fs.writeFileSync("_jd4a-doc.xml", content, "utf8");
console.log("DOC_XML_WRITTEN");
