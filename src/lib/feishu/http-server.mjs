import http from "node:http";

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    let raw = "";
    request.setEncoding("utf8");
    request.on("data", (chunk) => {
      raw += chunk;
    });
    request.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (error) {
        reject(error);
      }
    });
    request.on("error", reject);
  });
}

function writeJson(response, statusCode, payload) {
  response.statusCode = statusCode;
  response.setHeader("content-type", "application/json; charset=utf-8");
  response.end(JSON.stringify(payload));
}

export async function startBotHttpServer({ config, service }) {
  const callbackPath = config.bot.callbackPath;
  const server = http.createServer(async (request, response) => {
    try {
      if (request.method === "GET" && request.url === "/healthz") {
        writeJson(response, 200, { ok: true });
        return;
      }
      if (request.method !== "POST") {
        writeJson(response, 404, { ok: false, error: "not_found" });
        return;
      }
      const payload = await readJsonBody(request);
      if (payload?.challenge) {
        writeJson(response, 200, { challenge: payload.challenge });
        return;
      }
      if (request.url === callbackPath) {
        const result = await service.handleCardAction(payload);
        writeJson(response, 200, result || { ok: true });
        return;
      }
      writeJson(response, 404, { ok: false, error: "not_found" });
    } catch (error) {
      writeJson(response, 500, {
        ok: false,
        error: error.message || String(error),
      });
    }
  });

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(config.bot.listenPort, config.bot.listenHost, resolve);
  });

  return {
    server,
    close() {
      return new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    },
  };
}

