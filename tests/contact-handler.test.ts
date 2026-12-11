import assert from "node:assert/strict";
import test from "node:test";
import {
  createContactHandler,
  type ContactEmailConfig,
  type ContactTemplateParams,
} from "../src/server/contact-handler";

const origin = "https://portfolio.example";
const config: ContactEmailConfig = {
  serviceId: "service_test",
  templateId: "template_test",
  publicKey: "public_test",
  privateKey: "private_test",
};

function makeRequest(
  body: Record<string, unknown>,
  options: { ip?: string; method?: string } = {},
) {
  return new Request(`${origin}/api/contact`, {
    method: options.method ?? "POST",
    headers: {
      "content-type": "application/json",
      origin,
      "x-real-ip": options.ip ?? "203.0.113.10",
    },
    body: options.method === "GET" ? undefined : JSON.stringify(body),
  });
}

function makeHandler(overrides: {
  isAllowed?: (ip: string) => Promise<boolean>;
  sendEmail?: (config: ContactEmailConfig, params: ContactTemplateParams) => Promise<void>;
} = {}) {
  const sent: ContactTemplateParams[] = [];
  const errors: string[] = [];
  const handler = createContactHandler({
    getEmailConfig: () => config,
    isAllowed: overrides.isAllowed ?? (async () => true),
    sendEmail: overrides.sendEmail ?? (async (_config, params) => { sent.push(params); }),
    logError: (context) => { errors.push(context); },
  });
  return { handler, sent, errors };
}

test("sends a valid email contact with the configured template fields", async () => {
  const { handler, sent } = makeHandler();
  const response = await handler(makeRequest({
    name: "  Praise  ",
    contact: "spraise@example.com",
    message: "  Please contact me.  ",
  }));

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.deepEqual(sent, [{
    name: "Praise",
    email: "spraise@example.com",
    contact_label: "Email",
    contact: "spraise@example.com",
    message: "Please contact me.",
  }]);
});

test("sends phone contacts without using the phone number as Reply-To", async () => {
  const { handler, sent } = makeHandler();
  const response = await handler(makeRequest({
    name: "Praise",
    contact: "+234 916 178 4554",
    message: "Call me.",
  }));

  assert.equal(response.status, 200);
  assert.equal(sent[0].email, "");
  assert.equal(sent[0].contact_label, "Phone");
  assert.equal(sent[0].contact, "+234 916 178 4554");
});

test("rejects invalid name, contact, and message fields without sending", async () => {
  const { handler, sent } = makeHandler();

  const invalidInputs = [
    { name: "", contact: "praise@example.com", message: "Hello" },
    { name: "x".repeat(101), contact: "praise@example.com", message: "Hello" },
    { name: "Praise", contact: "not-an-email-or-phone", message: "Hello" },
    { name: "Praise", contact: "praise@example.com", message: " " },
    { name: "Praise", contact: "praise@example.com", message: "x".repeat(3001) },
  ];

  for (const input of invalidInputs) {
    const response = await handler(makeRequest(input));
    assert.equal(response.status, 400);
  }
  assert.deepEqual(sent, []);
});

test("silently accepts a filled honeypot without rate limiting or sending", async () => {
  let rateLimitCalls = 0;
  const { handler, sent } = makeHandler({
    isAllowed: async () => { rateLimitCalls += 1; return true; },
  });
  const response = await handler(makeRequest({
    website: "spam",
    name: "",
    contact: "",
    message: "",
  }));

  assert.equal(response.status, 200);
  assert.equal(rateLimitCalls, 0);
  assert.deepEqual(sent, []);
});

test("rejects requests over the shared rate limit", async () => {
  const { handler, sent } = makeHandler({ isAllowed: async () => false });
  const response = await handler(makeRequest({
    name: "Praise",
    contact: "praise@example.com",
    message: "Hello",
  }));

  assert.equal(response.status, 429);
  assert.deepEqual(sent, []);
});

test("returns a generic delivery failure and does not retry if EmailJS fails", async () => {
  let attempts = 0;
  const { handler, errors } = makeHandler({
    sendEmail: async () => {
      attempts += 1;
      throw new Error("provider unavailable");
    },
  });
  const response = await handler(makeRequest({
    name: "Praise",
    contact: "praise@example.com",
    message: "Hello",
  }));

  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { ok: false, error: "delivery_failed" });
  assert.equal(attempts, 1);
  assert.deepEqual(errors, ["Contact email provider request failed"]);
});

test("fails closed if the shared rate limiter is unavailable", async () => {
  const { handler, sent } = makeHandler({
    isAllowed: async () => { throw new Error("Redis unavailable"); },
  });
  const response = await handler(makeRequest({
    name: "Praise",
    contact: "praise@example.com",
    message: "Hello",
  }));

  assert.equal(response.status, 503);
  assert.deepEqual(sent, []);
});

test("rejects cross-origin requests", async () => {
  const { handler, sent } = makeHandler();
  const request = new Request(`${origin}/api/contact`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "https://attacker.example",
      "x-real-ip": "203.0.113.10",
    },
    body: JSON.stringify({
      name: "Praise",
      contact: "praise@example.com",
      message: "Hello",
    }),
  });
  const response = await handler(request);

  assert.equal(response.status, 403);
  assert.deepEqual(sent, []);
});
