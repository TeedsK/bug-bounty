import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../app.js";

test("malformed JSON requests count against the API rate limit", async () => {
  const app = createApp();
  const server = app.listen(0);
  const originalConsoleError = console.error;
  console.error = () => {};

  try {
    await new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });

    const { port } = server.address();
    let finalResponse;

    for (let attempt = 0; attempt < 201; attempt += 1) {
      finalResponse = await fetch(`http://127.0.0.1:${port}/api/jobs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{bad json"
      });
    }

    assert.equal(finalResponse.status, 429);
  } finally {
    console.error = originalConsoleError;
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
