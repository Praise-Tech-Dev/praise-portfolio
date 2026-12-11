export type ContactEmailConfig = {
  serviceId: string;
  templateId: string;
  publicKey: string;
  privateKey: string;
};

export type ContactTemplateParams = {
  name: string;
  email: string;
  contact_label: "Email" | "Phone";
  contact: string;
  message: string;
};

type ContactHandlerDependencies = {
  getEmailConfig: () => ContactEmailConfig | null;
  isAllowed: (ip: string) => Promise<boolean>;
  sendEmail: (config: ContactEmailConfig, params: ContactTemplateParams) => Promise<void>;
  logError: (context: string, error: unknown) => void;
};

const MAX_BODY_BYTES = 8 * 1024;
const MAX_NAME_LENGTH = 100;
const MAX_MESSAGE_LENGTH = 3000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[\d\s\-().]{7,25}$/;

function jsonResponse(status: number, body: Record<string, unknown>, headers?: HeadersInit) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
      ...headers,
    },
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidPhone(value: string) {
  const digitCount = value.match(/\d/g)?.length ?? 0;
  return PHONE_RE.test(value) && digitCount >= 7 && digitCount <= 15;
}

export function createContactHandler(dependencies: ContactHandlerDependencies) {
  return async function handleContactRequest(request: Request): Promise<Response> {
    if (request.method !== "POST") {
      return jsonResponse(405, { ok: false, error: "method_not_allowed" }, { Allow: "POST" });
    }

    const origin = request.headers.get("origin");
    if (!origin || origin !== new URL(request.url).origin) {
      return jsonResponse(403, { ok: false, error: "origin_not_allowed" });
    }

    if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
      return jsonResponse(415, { ok: false, error: "unsupported_media_type" });
    }

    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (contentLength > MAX_BODY_BYTES) {
      return jsonResponse(413, { ok: false, error: "request_too_large" });
    }

    let rawBody: string;
    try {
      rawBody = await request.text();
    } catch {
      return jsonResponse(400, { ok: false, error: "invalid_request" });
    }
    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
      return jsonResponse(413, { ok: false, error: "request_too_large" });
    }

    let payload: unknown;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return jsonResponse(400, { ok: false, error: "invalid_request" });
    }
    if (!isRecord(payload)) {
      return jsonResponse(400, { ok: false, error: "invalid_request" });
    }

    if (payload.website) {
      return jsonResponse(200, { ok: true });
    }

    const ip = request.headers.get("x-real-ip")?.trim() || "unknown";
    let isAllowed: boolean;
    try {
      isAllowed = await dependencies.isAllowed(ip);
    } catch (error) {
      dependencies.logError("Contact rate limiter unavailable", error);
      return jsonResponse(503, { ok: false, error: "temporarily_unavailable" });
    }
    if (!isAllowed) {
      return jsonResponse(429, { ok: false, error: "rate_limited" });
    }

    const name = typeof payload.name === "string" ? payload.name.trim() : "";
    const contact = typeof payload.contact === "string" ? payload.contact.trim() : "";
    const message = typeof payload.message === "string"
      ? payload.message.replace(/\r\n?/g, "\n").trim()
      : "";
    const contactIsEmail = contact.length <= 254 && EMAIL_RE.test(contact);
    const contactIsPhone = isValidPhone(contact);

    if (
      !name ||
      name.length > MAX_NAME_LENGTH ||
      /[\u0000-\u001f\u007f]/.test(name) ||
      (!contactIsEmail && !contactIsPhone) ||
      !message ||
      message.length > MAX_MESSAGE_LENGTH ||
      /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/i.test(message)
    ) {
      return jsonResponse(400, { ok: false, error: "invalid_input" });
    }

    const config = dependencies.getEmailConfig();
    if (!config) {
      return jsonResponse(503, { ok: false, error: "temporarily_unavailable" });
    }

    const templateParams: ContactTemplateParams = {
      name,
      email: contactIsEmail ? contact : "",
      contact_label: contactIsEmail ? "Email" : "Phone",
      contact,
      message,
    };

    try {
      await dependencies.sendEmail(config, templateParams);
      return jsonResponse(200, { ok: true });
    } catch (error) {
      dependencies.logError("Contact email provider request failed", error);
      return jsonResponse(502, { ok: false, error: "delivery_failed" });
    }
  };
}
