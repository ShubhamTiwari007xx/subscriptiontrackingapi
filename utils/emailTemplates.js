import dayjs from "dayjs";

const escapeHtml = (value) => {
  if (value === null || value === undefined) return "";
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
};

const formatMoney = (amount, currency) => {
  if (amount === null || amount === undefined) return "";
  const num = Number(amount);
  if (Number.isNaN(num)) return `${amount}`;

  const ccy = currency || "USD";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: ccy,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${num} ${ccy}`;
  }
};

const formatDate = (dateLike) => {
  if (!dateLike) return "";
  const d = dayjs(dateLike);
  if (!d.isValid()) return "";
  return d.format("MMM D, YYYY");
};

export const buildSubscriptionReminderEmail = ({
  userName,
  subscriptionName,
  renewalDate,
  daysBefore,
  price,
  currency,
  frequency,
  manageUrl,
} = {}) => {
  const safeName = escapeHtml(userName || "there");
  const safeSub = escapeHtml(subscriptionName || "your subscription");
  const safeDate = escapeHtml(formatDate(renewalDate) || "soon");
  const safePrice = escapeHtml(formatMoney(price, currency));
  const safeFreq = escapeHtml(frequency || "");
  const safeDays = Number.isFinite(Number(daysBefore)) ? Number(daysBefore) : undefined;

  const subject = safeDays
    ? `Reminder: ${safeSub} renews in ${safeDays} day${safeDays === 1 ? "" : "s"}`
    : `Reminder: ${safeSub} renewal`;

  const preheader = safeDays
    ? `${safeSub} renews on ${safeDate}.`
    : `${safeSub} renews on ${safeDate}.`;

  const ctaUrl = manageUrl || "";
  const ctaHtml = ctaUrl
    ? `<a href="${escapeHtml(ctaUrl)}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;padding:12px 16px;border-radius:10px;font-weight:600;">Manage subscription</a>`
    : "";

  const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${subject}</title>
  </head>
  <body style="margin:0;padding:0;background:#f3f4f6;font-family:system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,Cantarell,Noto Sans,Arial,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
      ${preheader}
    </div>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f3f4f6;padding:24px 0;">
      <tr>
        <td align="center">
          <table role="presentation" cellpadding="0" cellspacing="0" width="600" style="max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;box-shadow:0 8px 20px rgba(0,0,0,0.06);">
            <tr>
              <td style="padding:22px 24px;background:#111827;color:#ffffff;">
                <div style="font-size:14px;opacity:0.9;">Subscription Tracker</div>
                <div style="font-size:22px;font-weight:700;margin-top:6px;">Renewal reminder</div>
              </td>
            </tr>
            <tr>
              <td style="padding:24px;">
                <p style="margin:0 0 12px;font-size:16px;color:#111827;">Hi ${safeName},</p>
                <p style="margin:0 0 18px;font-size:15px;line-height:1.5;color:#374151;">
                  ${safeSub} is scheduled to renew on <strong>${safeDate}</strong>${
                    safeDays ? ` (${safeDays} day${safeDays === 1 ? "" : "s"} from now).` : "."
                  }
                </p>

                <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #e5e7eb;border-radius:12px;">
                  <tr>
                    <td style="padding:14px 16px;border-bottom:1px solid #e5e7eb;">
                      <div style="font-size:13px;color:#6b7280;">Subscription</div>
                      <div style="font-size:15px;color:#111827;font-weight:600;">${safeSub}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:14px 16px;border-bottom:1px solid #e5e7eb;">
                      <div style="font-size:13px;color:#6b7280;">Renewal date</div>
                      <div style="font-size:15px;color:#111827;font-weight:600;">${safeDate}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:14px 16px;">
                      <div style="font-size:13px;color:#6b7280;">Price</div>
                      <div style="font-size:15px;color:#111827;font-weight:600;">${safePrice}${safeFreq ? ` / ${safeFreq}` : ""}</div>
                    </td>
                  </tr>
                </table>

                <div style="margin-top:18px;">
                  ${ctaHtml}
                </div>

                <p style="margin:18px 0 0;font-size:12px;line-height:1.5;color:#6b7280;">
                  If you didn’t expect this email, you can ignore it.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 24px;background:#f9fafb;color:#6b7280;font-size:12px;">
                © ${new Date().getFullYear()} Subscription Tracker
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const textLines = [
    `Hi ${userName || "there"},`,
    "",
    `${subscriptionName || "Your subscription"} renews on ${formatDate(renewalDate) || "soon"}${
      safeDays ? ` (${safeDays} day${safeDays === 1 ? "" : "s"} from now).` : "."
    }`,
    safePrice ? `Price: ${formatMoney(price, currency)}${frequency ? ` / ${frequency}` : ""}` : "",
    manageUrl ? `Manage: ${manageUrl}` : "",
  ].filter(Boolean);

  return { subject, html, text: textLines.join("\n") };
};

export const emailTemplates = {
  buildSubscriptionReminderEmail,
};
  