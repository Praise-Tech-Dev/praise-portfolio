import emailjs from "@emailjs/nodejs";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import {
  createContactHandler,
  type ContactEmailConfig,
  type ContactTemplateParams,
} from "../src/server/contact-handler.js";

let ratelimit: Ratelimit | undefined;

function getRateLimiter() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    throw new Error("Upstash rate-limit environment variables are not configured.");
  }

  if (!ratelimit) {
    ratelimit = new Ratelimit({
      redis: new Redis({ url, token }),
      limiter: Ratelimit.slidingWindow(5, "15 m"),
      prefix: "praise-portfolio:contact",
    });
  }
  return ratelimit;
}

function getEmailConfig(): ContactEmailConfig | null {
  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;
  const privateKey = process.env.EMAILJS_PRIVATE_KEY;
  if (!serviceId || !templateId || !publicKey || !privateKey) return null;

  return { serviceId, templateId, publicKey, privateKey };
}

const handleContactRequest = createContactHandler({
  getEmailConfig,
  isAllowed: async (ip) => {
    const result = await getRateLimiter().limit(ip);
    return result.success;
  },
  sendEmail: async (config: ContactEmailConfig, params: ContactTemplateParams) => {
    await emailjs.send(config.serviceId, config.templateId, params, {
      publicKey: config.publicKey,
      privateKey: config.privateKey,
    });
  },
  logError: (context, error) => {
    const detail = error instanceof Error ? error.message : "Unknown error";
    console.error(context, detail);
  },
});

export default {
  fetch: handleContactRequest,
};
