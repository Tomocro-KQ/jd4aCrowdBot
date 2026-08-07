# Agent Memory

## 协作方式

- 不要每一步都发中间描述或等用户说“继续”。
- 一次执行完多个检查/修改/验证，最后只汇报结果。
- 能自动化的 CDP 操作要串成脚本一次完成，不等用户手动配合。
- 避免长时间阻塞命令；需要用户参与时先说明影响范围和时长。

## 项目记忆

- 项目只计算人数，不建包，不调用 create/update。
- 只用 estimateCount，并在 CDP 会话中拦截 create/update。
- 飞书主菜单进入场景卡：A=购买+广告+4A分布，B=浏览+广告。
- 规则卡使用飞书卡片 2.0 table，rows 直接用列名做 key；按钮直接放 elements，用 behaviors callback。
