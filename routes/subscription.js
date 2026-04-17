import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
    cancelSubscription,
    createSubscription,
    deleteSubscription,
    getSubscriptionById,
    getUpcomingRenewals,
    getUsersSubscriptions,
    updateSubscription,
} from "../controllers/subscription.controller.js";
const subscriptionRouter = Router();

// All subscription endpoints are protected.
subscriptionRouter.use(authMiddleware);

// List authenticated user's subscriptions
subscriptionRouter.get('/', getUsersSubscriptions);

// Create a new subscription for authenticated user
subscriptionRouter.post('/', createSubscription);

// Upcoming renewals must be defined before '/:id' (otherwise it's treated as an id).
subscriptionRouter.get('/upcoming-renewals', getUpcomingRenewals);
// Backward-compatible alias (typo) — keep until clients are updated.
subscriptionRouter.get('/upcomimg-renewals', getUpcomingRenewals);

// Get all subscriptions for a specific user (must match authenticated user)
subscriptionRouter.get('/users/:id', getUsersSubscriptions);

// Cancel a subscription
subscriptionRouter.put('/:id/cancel', cancelSubscription);

// CRUD by id
subscriptionRouter.get('/:id', getSubscriptionById);
subscriptionRouter.put('/:id', updateSubscription);
subscriptionRouter.delete('/:id',    deleteSubscription);


export default subscriptionRouter;
