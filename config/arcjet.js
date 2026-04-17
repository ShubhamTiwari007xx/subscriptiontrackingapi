import arcjet, { detectBot, shield, tokenBucket } from "@arcjet/node";
import { ARCJET_KEY } from "./env.js";

const isDev = process.env.NODE_ENV !== "production";

export const aj = arcjet({
  key: ARCJET_KEY,

  characteristics: ["ip.src"],

  rules: [
    shield({
      mode: isDev ? "DRY_RUN" : "LIVE"
    }),

    detectBot({
      mode: isDev ? "DRY_RUN" : "LIVE",

      // allow search engines etc
      allow: [
        "CATEGORY:SEARCH_ENGINE"
      ]
    })
  ]
});

export default aj;


