import { Subscription } from "../models/subcription.model.js";
import { workflowClient } from "../config/upstash.js";

const pickFrequency = (body) => body?.frequency ?? body?.duration ?? body?.durations;

const shouldRecalculateEndDate = (body) =>
  body?.startDate !== undefined || pickFrequency(body) !== undefined;

const getBaseUrlFromRequest = (req) => `${req.protocol}://${req.get("host")}`;

export const createSubscription = async (req, res, next) => {
  try {
    const frequency = pickFrequency(req.body);

    // Don't allow callers to spoof ownership by sending `user` in the body.
    const { user: _ignoredUser, ...bodyWithoutUser } = req.body || {};

    const payload = {
      ...bodyWithoutUser,
      ...(frequency ? { frequency } : {}),
      user: req.user?._id, // populated by auth middleware
    };

    const subscriptionData = await Subscription.create(payload);

    // Trigger reminder workflow (best-effort; subscription creation shouldn't fail if workflow trigger fails)
    let workflowRunId;
    let workflowTriggerError;
    try {
      const url = `${getBaseUrlFromRequest(req)}/api/workflow/subscription/reminder`;
      const result = await workflowClient.trigger({
        url,
        body: { subscriptionId: subscriptionData._id?.toString() },
        headers: { "content-type": "application/json" },
        retries: 0,
      });
      workflowRunId = result?.workflowRunId;
    } catch {
      workflowRunId = undefined;
      workflowTriggerError = "Failed to trigger workflow";
    }

    return res.status(201).json({
      message: "Subscription created successfully",
      data: subscriptionData,
      ...(workflowRunId ? { workflowRunId } : {}),
      ...(workflowRunId
        ? {}
        : process.env.NODE_ENV !== "production"
          ? {
              workflow: {
                triggered: false,
                qstashUrl: process.env.QSTASH_URL,
                hint:
                  "To get workflowRunId, QSTASH_URL and QSTASH_TOKEN must match the same environment (local qstash-cli dev OR Upstash cloud). Restart the server after changing env vars.",
                error: workflowTriggerError,
              },
            }
          : {}),
    });
  } catch (err) {
    return next(err);
  }
};

export const getUsersSubscriptions = async (req, res, next) => {
  try {
    const requestedUserId = req.params?.id;
    if (requestedUserId && req.user?._id?.toString() !== requestedUserId) {
      return res
        .status(403)
        .json({ message: "You are not authorized to view these subscriptions" });
    }

    const subscriptions = await Subscription.find({
      user: requestedUserId || req.user._id,
    });

    return res.status(200).json({
      message: "Subscriptions retrieved successfully",
      data: subscriptions,
    });
  } catch (err) {
    return next(err);
  }
};

export const getSubscriptionById = async (req, res, next) => {
  try {
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!subscription) {
      return res.status(404).json({ message: "Subscription not found" });
    }

    return res.status(200).json({
      message: "Subscription retrieved successfully",
      data: subscription,
    });
  } catch (err) {
    return next(err);
  }
};

export const updateSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!subscription) {
      return res.status(404).json({ message: "Subscription not found" });
    }

    // Prevent ownership change via updates.
    const { user: _ignoredUser, ...bodyWithoutUser } = req.body || {};
    const frequency = pickFrequency(bodyWithoutUser);
    const updatePayload = {
      ...bodyWithoutUser,
      ...(frequency ? { frequency } : {}),
    };

    // `findOneAndUpdate` doesn't run `pre("save")` hooks. We update + `save()` so
    // model logic (like auto endDate) can run.
    Object.assign(subscription, updatePayload);

    // If startDate/frequency changed and caller didn't supply endDate, clear it so the model hook can re-calc.
    if (updatePayload?.endDate === undefined && shouldRecalculateEndDate(updatePayload)) {
      subscription.endDate = undefined;
    }

    await subscription.save();

    return res.status(200).json({
      message: "Subscription updated successfully",
      data: subscription,
    });
  } catch (err) {
    return next(err);
  }
};

export const deleteSubscription = async (req, res, next) => {
  try {
    const deletedSubscription = await Subscription.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!deletedSubscription) {
      return res.status(404).json({ message: "Subscription not found" });
    }

    return res.status(200).json({ message: "Subscription deleted successfully" });
  } catch (err) {
    return next(err);
  }
};

export const cancelSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { status: "cancelled" },
      { new: true }
    );

    if (!subscription) {
      return res.status(404).json({ message: "Subscription not found" });
    }

    return res.status(200).json({
      message: "Subscription cancelled successfully",
      data: subscription,
    });
  } catch (err) {
    return next(err);
  }
};

export const getUpcomingRenewals = async (req, res, next) => {
  try {
    if (!req.user?._id) return res.status(401).json({ message: "Unauthorized" });

    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const endExclusive = new Date(start);
    endExclusive.setDate(endExclusive.getDate() + 7);

    const upcomingRenewals = await Subscription.find({
      user: req.user._id,
      // Some tutorials name this `renewalDate`; this project currently uses `endDate`.
      $or: [
        { endDate: { $gte: start, $lt: endExclusive } },
        { renewalDate: { $gte: start, $lt: endExclusive } },
      ],
    })
      .sort({ endDate: 1, renewalDate: 1 })
      .lean();

    return res.status(200).json({
      message: "Upcoming renewals (next 7 days) retrieved successfully",
      data: upcomingRenewals,
    });
  } catch (err) {
    return next(err);
  }
};
