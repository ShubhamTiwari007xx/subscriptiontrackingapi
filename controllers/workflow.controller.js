import dayjs from "dayjs";
import { Subscription } from "../models/subcription.model.js";
import { buildSubscriptionReminderEmail } from "../utils/emailTemplates.js";
import {
  accountEmail,
  emailConfigError,
  isEmailConfigured,
  transporter,
} from "../utils/mailer.js";

const REMINDER_DAYS = [7, 5, 3, 1];

const getSubscriptionIdFromPayload = (payload) => {
  if (!payload) return undefined;
  if (typeof payload === "string") return payload;
  if (typeof payload === "object" && payload.subscriptionId) return payload.subscriptionId;
  return undefined;
};

const fetchSubscription = async (context, subscriptionId) => {
  return await context.run("fetch subscription", async () => {
    return Subscription.findById(subscriptionId)
      .populate({ path: "user", select: "name email" })
      .lean();
  });
};

const logReminder = async (
  context,
  label,
  { subscriptionId, user, subscription, renewalDateIso, daysBefore }
) => {
  return await context.run(label, async () => {
    const userName = user?.name ?? "unknown";
    const userEmail = user?.email ?? "unknown";
    const email = buildSubscriptionReminderEmail({
      userName,
      subscriptionName: subscription?.name,
      renewalDate: renewalDateIso,
      daysBefore,
      price: subscription?.price,
      currency: subscription?.currency,
      frequency: subscription?.frequency,
    });
    console.log(
      `Triggering ${label} for subscription ${subscriptionId} to ${userName} (${userEmail})`
    );
    console.log(`Email subject: ${email.subject}`);

    if (!isEmailConfigured) {
      console.log(`Email not configured (${emailConfigError}). Skipping send.`);
      return;
    }

    if (!user?.email) {
      console.log("User email missing. Skipping send.");
      return;
    }

    await transporter.sendMail({
      from: accountEmail,
      to: user.email,
      subject: email.subject,
      text: email.text,
      html: email.html,
    });
  });
};

export const sendReminders = async (context) => {
  const subscriptionId = getSubscriptionIdFromPayload(context.requestPayload);
  if (!subscriptionId) {
    throw new Error("Missing `subscriptionId` in workflow request payload");
  }

  const subscription = await fetchSubscription(context, subscriptionId);
  if (!subscription) return;
  if (subscription.status !== "active") return;

  // Use a deterministic "now" value (workflows can replay).
  const nowIso = await context.run("now", async () => new Date().toISOString());
  const now = dayjs(nowIso);

  const renewalDateRaw = subscription.endDate ?? subscription.renewalDate;
  if (!renewalDateRaw) return;

  const renewalDate = dayjs(renewalDateRaw);
  if (!renewalDate.isValid()) return;

  if (renewalDate.isBefore(now)) {
    await context.run("past due", async () => {
      console.log(
        `Subscription ${subscriptionId} is past due for renewal. Stopping workflow...`
      );
    });
    return;
  }

  for (const daysBefore of REMINDER_DAYS) {
    const reminderDate = renewalDate.subtract(daysBefore, "day");

    if (reminderDate.isAfter(now)) {
      await context.run(`schedule ${daysBefore}d`, async () => {
        console.log(
          `Sleeping until reminder (${daysBefore} days before) at ${reminderDate.toISOString()}`
        );
      });

      await context.sleepUntil(
        `sleep until ${daysBefore}d`,
        reminderDate.toDate()
      );
      await logReminder(
        context,
        `reminder ${daysBefore} days before`,
        {
          subscriptionId,
          user: subscription.user,
          subscription,
          renewalDateIso: renewalDate.toISOString(),
          daysBefore,
        }
      );
    }
  }
};
