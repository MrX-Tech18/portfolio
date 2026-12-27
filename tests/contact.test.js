const assert = require("node:assert/strict");
const test = require("node:test");
const handler = require("../api/contact");

const environment = {
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL,
  CONTACT_TO_EMAIL: process.env.CONTACT_TO_EMAIL,
};

test.before(() => {
  process.env.RESEND_API_KEY = "test-api-key";
  process.env.RESEND_FROM_EMAIL = "portfolio@example.com";
  process.env.CONTACT_TO_EMAIL = "inbox@example.com";
});

test.after(() => {
  Object.entries(environment).forEach(([key, value]) => {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  });
});

function createResponse() {
  return {
    headers: {},
    statusCode: 200,
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

async function submit(body, { headers = {}, fetchImpl } = {}) {
  const originalFetch = global.fetch;
  if (fetchImpl) global.fetch = fetchImpl;

  const response = createResponse();
  try {
    await handler(
      {
        method: "POST",
        headers: {
          host: "portfolio.example",
          "content-type": "application/json",
          ...headers,
        },
        body,
      },
      response,
    );
    return response;
  } finally {
    global.fetch = originalFetch;
  }
}

const validInquiry = {
  name: "Taylor Client",
  email: "taylor@example.com",
  role: "Founder",
  service: "Business Support",
  message: "I would like help organizing recurring operations.",
  website: "",
};

test("rejects a filled honeypot without contacting the email provider", async () => {
  let providerCalled = false;
  const response = await submit(
    { ...validInquiry, website: "https://spam.example" },
    {
      fetchImpl: async () => {
        providerCalled = true;
      },
    },
  );

  assert.equal(response.statusCode, 400);
  assert.equal(providerCalled, false);
});

test("rejects cross-origin submissions", async () => {
  let providerCalled = false;
  const response = await submit(validInquiry, {
    headers: { origin: "https://attacker.example" },
    fetchImpl: async () => {
      providerCalled = true;
    },
  });

  assert.equal(response.statusCode, 403);
  assert.equal(providerCalled, false);
});

test("rejects invalid inquiry fields before contacting the provider", async () => {
  let providerCalled = false;
  const response = await submit(
    { ...validInquiry, service: "Unknown service" },
    {
      headers: { origin: "https://portfolio.example" },
      fetchImpl: async () => {
        providerCalled = true;
      },
    },
  );

  assert.equal(response.statusCode, 400);
  assert.equal(providerCalled, false);
});

test("confirms success only after the provider accepts the inquiry", async () => {
  const response = await submit(validInquiry, {
    headers: { origin: "https://portfolio.example" },
    fetchImpl: async (url, options) => {
      assert.equal(url, "https://api.resend.com/emails");
      assert.equal(options.method, "POST");
      return {
        ok: true,
        status: 200,
        json: async () => ({ id: "test-message-id" }),
      };
    },
  });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body, { success: true });
});

test("returns an error when the email provider rejects the inquiry", async () => {
  const response = await submit(validInquiry, {
    fetchImpl: async () => ({
      ok: false,
      status: 503,
      headers: { get: () => "application/json" },
      json: async () => ({ message: "Provider unavailable" }),
    }),
  });

  assert.equal(response.statusCode, 502);
  assert.equal(response.body.success, undefined);
  assert.match(response.body.error, /Unable to send/);
});
