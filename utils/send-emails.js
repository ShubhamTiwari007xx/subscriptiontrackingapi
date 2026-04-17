import {
  buildSubscriptionReminderEmail,
} from "./emailTemplates.js";
import {
  accountEmail,
  emailConfigError,
  isEmailConfigured,
  transporter,
} from "./mailer.js";

const SUPPORTED_TEMPLATES = new Set(["reminder", "subscription-reminder"]);

export const sendReminderEmail = async (to, type, subscription) => {
  if (!to || !type || !subscription) {
    throw new Error("Missing parameters for sending email");
  }

  if (!SUPPORTED_TEMPLATES.has(type)) {
    throw new Error(`No email template found for type: ${type}`);
  }

  if (!isEmailConfigured || !transporter) {
    throw new Error(emailConfigError || "Email transport is not configured");
  }

  const emailContent = buildSubscriptionReminderEmail({
    userName: subscription.user?.name,
    subscriptionName: subscription.name,
    renewalDate: subscription.endDate ?? subscription.renewalDate,
    price: subscription.price,
    currency: subscription.currency,
    frequency: subscription.frequency,
  });

  return transporter.sendMail({
    from: accountEmail,
    to,
    subject: emailContent.subject,
    text: emailContent.text,
    html: emailContent.html,
  });
};

export default {
  sendReminderEmail,
  transporter,
};
