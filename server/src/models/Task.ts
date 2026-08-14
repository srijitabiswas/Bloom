import { Schema, model, type Document, type Types } from 'mongoose';

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';
export type TaskStatus = 'active' | 'completed' | 'archived';
export type RecurrenceFrequency = 'none' | 'daily' | 'weekly' | 'monthly';

interface ISubtask {
  _id: Types.ObjectId;
  title: string;
  isDone: boolean;
}

export interface ITask extends Document {
  user: Types.ObjectId;
  title: string;
  description?: string;
  category: string;
  priority: TaskPriority;
  dueDate?: Date;
  reminderAt?: Date;
  estimatedMinutes?: number;
  tags: string[];
  emoji?: string;
  recurrence: {
    frequency: RecurrenceFrequency;
    daysOfWeek?: number[];
  };
  subtasks: ISubtask[];
  notes?: string;
  colorLabel?: string;
  status: TaskStatus;
  completedAt?: Date;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const subtaskSchema = new Schema<ISubtask>({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  isDone: { type: Boolean, default: false },
});

const taskSchema = new Schema<ITask>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, maxlength: 2000 },
    // Free string with a client-suggested list (Personal/Study/Work/Health/Shopping)
    // rather than an enum — new categories shouldn't need a schema migration.
    category: { type: String, default: 'personal', trim: true, index: true },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
      index: true,
    },
    dueDate: { type: Date, index: true },
    reminderAt: Date,
    estimatedMinutes: { type: Number, min: 0 },
    tags: [{ type: String, trim: true, maxlength: 40 }],
    emoji: { type: String, maxlength: 8 },
    recurrence: {
      frequency: {
        type: String,
        enum: ['none', 'daily', 'weekly', 'monthly'],
        default: 'none',
      },
      daysOfWeek: [{ type: Number, min: 0, max: 6 }],
    },
    subtasks: { type: [subtaskSchema], default: [] },
    notes: { type: String, maxlength: 2000 },
    colorLabel: String,
    status: {
      type: String,
      enum: ['active', 'completed', 'archived'],
      default: 'active',
      index: true,
    },
    completedAt: Date,
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

// Shape matches the "today / upcoming / overdue" filters the Task Management
// screen runs constantly — see docs/03-database-schema.md.
taskSchema.index({ user: 1, status: 1, dueDate: 1 });
taskSchema.index({ title: 'text', notes: 'text' });

export default model<ITask>('Task', taskSchema);
