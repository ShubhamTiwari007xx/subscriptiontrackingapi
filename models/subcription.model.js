import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Subscription name is required"],
        unique: true,
        trim: true,
        minLength: [3, "Subscription name must be at least 3 characters long"],
        maxLength: [100, "Subscription name must be at most 100 characters long"],
    },
    price: {
        type: Number,
        required: [true, "Subscription price is required"],
        min: [0, "Subscription price must be a positive number"],
    },
    currency: {
        type: String,
        enum: ["USD", "EUR", "GBP", "INR", "JPY"],
        default: "INR",
        required: [true, "Currency is required"],
    },
    frequency: {
        type: String,
        enum: ["daily", "weekly", "monthly", "yearly"],
        required: [true, "Frequency is required"],
    },
    category: {
        type: String,
        enum: ["sports", "lifestyle", "technology", "entertainment", "education"],
        required: [true, "Category is required"],
    },
    paymentMethod: {
        type: String,
        required: [true, "Payment method is required"],
        trim: true,
    },
    status: {
        type: String,
        enum: ["active", "inactive", "cancelled", "expired"],
        default: "active",
    },
    startDate: {
        type: Date,
        required: [true, "Start date is required"],
        validate: {
            validator: function (value) {
                return value <= new Date();
            },
            message: "Start date must be in the past",
        },
    },
    endDate: {
        type: Date,
        validate: {
            validator: function (value) {
                return value > this.startDate;
            },
            message: "End date must be after start date",
        },
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User reference is required"],
        index: true,
    },
}, {
    timestamps: true,
});

//AUTO-CALCULATE END DATE BASED ON DURATION
subscriptionSchema.pre("save", function () {
    if (this.endDate) return;

    const renewalPeriod = {
      daily: 1,
      weekly: 7,
      monthly: 30,
      yearly: 365,
    };

    const days = renewalPeriod[this.frequency];
    if (!days) return;

    this.endDate = new Date(this.startDate);
    this.endDate.setDate(this.endDate.getDate() + days);

    //auto-update status to expired if endDate is past
    if (this.endDate < new Date()) {
      this.status = "expired";
    }
});

export  const Subscription = mongoose.model("Subscription", subscriptionSchema);

