import mongoose from 'mongoose';

export const REGISTRATION_STATUSES = ['registered', 'cancelled', 'attended'];

const registrationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student is required'],
      index: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event is required'],
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: REGISTRATION_STATUSES,
        message: '{VALUE} is not a valid registration status',
      },
      default: 'registered',
      index: true,
    },
    registeredAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to quickly find active registrations and event participant lists
registrationSchema.index({ event: 1, status: 1 });
registrationSchema.index({ student: 1, status: 1 });

// Prevent duplicate active registrations for the same student and event
registrationSchema.index(
  { student: 1, event: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['registered', 'attended'] } },
  }
);

export const Registration = mongoose.model('Registration', registrationSchema);
