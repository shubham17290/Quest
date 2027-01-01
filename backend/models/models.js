const mongoose = require("mongoose");

// Shared validators -----------------------------------------------------------
const nonEmptyTrimmed = {
  trim: true,
  maxlength: [1000, "Value is too long"],
};

function dedupeMembers(members) {
  if (!Array.isArray(members)) return members;
  const seen = new Set();
  return members.filter((m) => {
    const key = String(m);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email address"],
    },
    // `select: false` + explicit projections guarantee the hash is never
    // returned by default queries or API responses.
    password: { type: String, required: true, select: false },
    avatar: { type: String, default: null },
    interests: { type: [String], default: [] },
    availableTimes: { type: [String], default: [] },
    courses: { type: [String], default: [] },
    mood: { type: String, default: "happy" },
    // Kept in sync with Group.members by the group controllers.
    groups: [{ type: mongoose.Schema.Types.ObjectId, ref: "Group" }],
    passwordResetTokenHash: { type: String, select: false, default: null },
    passwordResetExpires: { type: Date, select: false, default: null },
  },
  { timestamps: true }
);

const groupStudySessionSchema = new mongoose.Schema(
  {
    date: { type: Date, default: Date.now },
    musicMood: { type: String, trim: true, default: "" },
  },
  { _id: true }
);

const groupSchema = new mongoose.Schema(
  {
    members: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      default: [],
      validate: {
        validator: (members) => dedupeMembers(members).length === members.length,
        message: "Group members must not contain duplicates",
      },
    },
    // The authenticated user who created the group (permission checks).
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    course: { type: String, trim: true, default: "" },
    studySessions: { type: [groupStudySessionSchema], default: [] },
  },
  { timestamps: true }
);
// Multikey index: membership lookups (Group.find({ members: userId })).
groupSchema.index({ members: 1 });

const studyMaterialSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "" },
    category: { type: String, trim: true, default: "General" },
    content: { type: String, default: "" },
    fileUrl: { type: String, default: null },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);
studyMaterialSchema.index({ userId: 1, createdAt: -1 });
studyMaterialSchema.index({ userId: 1, category: 1 });

const quizQuestionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, ...nonEmptyTrimmed },
    options: {
      type: [String],
      default: [],
      validate: {
        validator: (options) =>
          Array.isArray(options) &&
          options.length >= 2 &&
          options.every((o) => typeof o === "string" && o.trim().length > 0),
        message: "Each question needs at least two non-empty options",
      },
    },
    correctAnswer: {
      type: Number,
      required: true,
      validate: {
        validator: function (value) {
          if (!Number.isInteger(value) || value < 0) return false;
          const options = this.options || [];
          return options.length === 0 || value < options.length;
        },
        message: "correctAnswer must be a valid option index",
      },
    },
    explanation: { type: String, default: "" },
  },
  { _id: true }
);

const quizAttemptSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    score: { type: Number, min: 0, default: 0 },
    totalQuestions: { type: Number, min: 0, default: 0 },
    // Spec field name; `completedAt` kept for backward compatibility.
    attemptedAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const quizSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "" },
    category: { type: String, trim: true, default: "General" },
    questions: { type: [quizQuestionSchema], default: [] },
    attempts: { type: [quizAttemptSchema], default: [] },
  },
  { timestamps: true }
);
quizSchema.index({ userId: 1, createdAt: -1 });

const studySessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    duration: {
      type: Number,
      required: true,
      validate: {
        validator: (v) => typeof v === "number" && Number.isFinite(v) && v > 0,
        message: "duration must be a positive number",
      },
    },
    date: { type: Date, default: Date.now },
    notes: { type: String, default: "" },
    productivity: { type: Number, min: 1, max: 5, default: 3 },
  },
  { timestamps: true }
);
studySessionSchema.index({ userId: 1, date: -1 });

const goalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "" },
    targetDate: { type: Date, required: true },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    completed: { type: Boolean, default: false },
    category: { type: String, trim: true, default: "General" },
  },
  { timestamps: true }
);
goalSchema.index({ userId: 1, targetDate: 1 });
goalSchema.index({ userId: 1, createdAt: -1 });

const eventSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "" },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    category: { type: String, trim: true, default: "Study" },
    color: { type: String, default: "#3949ab" },
    allDay: { type: Boolean, default: false },
    reminders: [{ type: Date }],
  },
  { timestamps: true }
);
// Document-level range check (create/save). findOneAndUpdate paths are
// additionally validated in the event controller against the merged record.
eventSchema.pre("validate", function () {
  if (this.startDate && this.endDate && new Date(this.endDate) < new Date(this.startDate)) {
    throw new Error("endDate must not be before startDate");
  }
});
eventSchema.index({ userId: 1, startDate: 1 });

const User = mongoose.model("User", userSchema);
const Group = mongoose.model("Group", groupSchema);
const StudyMaterial = mongoose.model("StudyMaterial", studyMaterialSchema);
const Quiz = mongoose.model("Quiz", quizSchema);
const StudySession = mongoose.model("StudySession", studySessionSchema);
const Goal = mongoose.model("Goal", goalSchema);
const Event = mongoose.model("Event", eventSchema);

module.exports = {
  User,
  Group,
  StudyMaterial,
  Quiz,
  StudySession,
  Goal,
  Event,
};
