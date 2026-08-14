import { Schema, model, type Document, type Types } from 'mongoose';

export type MoodValue = 'great' | 'good' | 'okay' | 'low' | 'rough';

export interface IMoodEntry extends Document {
  user: Types.ObjectId;
  /** 'YYYY-MM-DD' — one entry per user per day, see docs/03-database-schema.md */
  date: string;
  mood: MoodValue;
  journalText?: string;
  createdAt: Date;
  updatedAt: Date;
}

const moodEntrySchema = new Schema<IMoodEntry>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    mood: {
      type: String,
      enum: ['great', 'good', 'okay', 'low', 'rough'],
      required: true,
    },
    journalText: { type: String, maxlength: 2000 },
  },
  { timestamps: true },
);

moodEntrySchema.index({ user: 1, date: 1 }, { unique: true });

export default model<IMoodEntry>('MoodEntry', moodEntrySchema);
