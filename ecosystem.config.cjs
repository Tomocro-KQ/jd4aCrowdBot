module.exports = {
  apps: [
    {
      name: "jd4a-bot",
      script: "./src/cli.mjs",
      cwd: __dirname,
      interpreter: "C:\\Program Files\\nodejs\\node.exe",
      args: [
        "lark-bot",
        "--config",
        "examples/feishu/bot.config.sdk.example.json",
      ],
      autorestart: true,
      max_restarts: 10,
      restart_delay: 5000,
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};
