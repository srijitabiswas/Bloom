import { Schema, model, type Document, type Types } from 'mongoose';

export type HabitFrequency = 'daily' | 'weekly' | 'customDays';

export interface IHabit extends Document {
  user: Types.ObjectId;
  name: string;
  emoji?: string;
  colorLabel?: string;
  targetFrequency: HabitFrequency;
  targetDaysOfWeek?: number[];
  archivedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const habitSchema = new Schema<IHabit>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    emoji: { type: String, maxlength: 8 },
    colorLabel: String,
    targetFrequency: {
      type: String,
      enum: ['daily', 'weekly', 'customDays'],
      default: 'daily',
    },
    targetDaysOfWeek: [{ type: Number, min: 0, max: 6 }],
    archivedAt: { type: Date, index: true },
  },
  { timestamps: true },
);

// Archived habits are hidden, not deleted — logs stay intact for stats history.
habitSchema.index({ user: 1, archivedAt: 1 });

export default model<IHabit>('Habit', habitSchema);
