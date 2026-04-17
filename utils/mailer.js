import nodemailer from "nodemailer";
import { EMAIL_PASSWORD, EMAIL_USER } from "../config/env.js";

const normalizedEmailUser = EMAIL_USER?.trim() || "";
const normalizedEmailPassword = EMAIL_PASSWORD?.trim() || "";

export const accountEmail = normalizedEmailUser;
export const emailConfigError = !normalizedEmailUser
  ? "EMAIL_USER is missing"
  : !normalizedEmailPassword
    ? "EMAIL_PASSWORD is missing"
    : null;
export const isEmailConfigured = !emailConfigError;

export const transporter = isEmailConfigured
  ? nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: normalizedEmailUser,
        pass: normalizedEmailPassword,
      },
    })
  : null;

export const verifyMailTransport = async () => {
  if (!transporter) {
    throw new Error(emailConfigError || "Email transport is not configured");
  }

  await transporter.verify();
  return true;
};
