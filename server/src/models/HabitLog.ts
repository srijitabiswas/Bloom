import { Schema, model, type Document, type Types } from 'mongoose';

export interface IHabitLog extends Document {
  habit: Types.ObjectId;
  user: Types.ObjectId;
  /** 'YYYY-MM-DD' — see docs/03-database-schema.md for why this is a string, not a Date */
  date: string;
  completed: boolean;
  createdAt: Date;
}

const habitLogSchema = new Schema<IHabitLog>(
  {
    habit: { type: Schema.Types.ObjectId, ref: 'Habit', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    completed: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// One log per habit per day — this index is what makes "toggle today's habit"
// a safe upsert instead of something application code has to police.
habitLogSchema.index({ habit: 1, date: 1 }, { unique: true });
// Backs "all logs for this user in a date range", used by the streak/consistency
// calculations in the statistics aggregation.
habitLogSchema.index({ user: 1, date: 1 });

export default model<IHabitLog>('HabitLog', habitLogSchema);
