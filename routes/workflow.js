import { Router } from "express";
import { serve } from "@upstash/workflow/express";
import { sendReminders } from "../controllers/workflow.controller.js";

const workflowRouter = Router();

// In development, disable QStash signature verification by default (local qstash-cli dev tokens/keys differ from cloud).
// In production, omit `receiver` so the SDK verifies using QSTASH_CURRENT_SIGNING_KEY / QSTASH_NEXT_SIGNING_KEY env vars.
const serveOptions =
  process.env.NODE_ENV === "production" ? {} : { receiver: undefined };

workflowRouter.use("/subscription/reminder", serve(sendReminders, serveOptions));

workflowRouter.get("/", (req, res) => {
  res.json({ message: "Workflow router is up" });
});

export default workflowRouter;
