import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    firstname: {
        type: String,
        required: true
    },
    middlename: {
        type: String,
    },
    lastname: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    idcard: {
        type: String
    },
    password: {
        type: String,
        required: true
    },
    verified: {
        type: Boolean,
        default: false
    },
    idVerified: {
        type: Boolean,
        default: false
    },
    idRejected: {
        type: Boolean,
        default: false
    },
    idRejectedReason: {
        type: String,
        default: ''
    },
    idRejectedAt: {
        type: Date
    },
    contact: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: false
    },
    dateofbirth: {
        type: Date,
        required: true
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    age: {
        type: Number,
        min: 0
    },
    cart: [{
        item: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        quantity: { type: Number, default: 1, min: 1 }
    }],
    orders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Order' }],
    loginAttempts: {
        type: Number,
        default: 0
    },
    lockUntil: {
        type: Date
    },
    shippingAddresses: [{
        label: { type: String, required: true },
        street: { type: String, required: true },
        city: { type: String, required: true },
        province: { type: String, required: true },
        region: { type: String, enum: ['Luzon', 'Visayas', 'Mindanao'], required: true },
        zipcode: { type: String, required: true },
        country: { type: String, default: 'Philippines' },
        latitude: { type: Number },
        longitude: { type: Number }
    }]
}, { timestamps: true });

// Virtual for checking if account is locked
userSchema.virtual('isLocked').get(function() {
    return !!(this.lockUntil && this.lockUntil > Date.now());
});

// Method to increment login attempts
userSchema.methods.incLoginAttempts = function() {
    // If we have a previous lock that has expired, restart at 1
    if (this.lockUntil && this.lockUntil < Date.now()) {
        return this.updateOne({
            $set: { loginAttempts: 1 },
            $unset: { lockUntil: 1 }
        });
    }
    
    const updates = { $inc: { loginAttempts: 1 } };
    const attempts = this.loginAttempts + 1;
    
    // Lock account after 5 failed attempts with exponential timeout
    // 5 attempts: 5 mins, 6 attempts: 20 mins (5 * 2^2), 7 attempts: 80 mins (5 * 2^4), etc.
    if (attempts >= 5) {
        const lockDurationMinutes = 5 * Math.pow(2, (attempts - 5) * 2);
        updates.$set = { lockUntil: Date.now() + (lockDurationMinutes * 60 * 1000) };
    }
    
    return this.updateOne(updates);
};

// Method to reset login attempts
userSchema.methods.resetLoginAttempts = function() {
    return this.updateOne({
        $set: { loginAttempts: 0 },
        $unset: { lockUntil: 1 }
    });
};

// Pre-save hook to calculate age from date of birth
userSchema.pre('save', function (next) {
    if (this.dateofbirth) {
        const ageDifMs = Date.now() - this.dateofbirth.getTime();
        const ageDate = new Date(ageDifMs);
        this.age = Math.abs(ageDate.getUTCFullYear() - 1970);
    }
    next();
});

export default mongoose.model("User", userSchema);