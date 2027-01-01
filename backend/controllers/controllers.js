const {
  User,
  Group,
  StudyMaterial,
  Quiz,
  StudySession,
  Goal,
  Event,
} = require("../models/models");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { successMessages, errorMessages } = require("../views/views");
const { getMusicRecommendation, chatWithAI } = require("../services/services");
const { get } = require("axios");
const {
  sendPasswordResetEmail,
  isEmailConfigured,
} = require("../services/emailService");
const { createRateLimiter } = require("../services/rateLimit");
const { isValidObjectId, pickAllowedFields } = require("../services/security");
const {
  validateRequiredFields,
  validateStringLengths,
  validateObjectIdField,
  validateNumericBounds,
  validateEnumValues,
} = require("../middleware/validation");

// Mongoose validation/cast failures are client errors, not server errors.
function sendControllerError(res, error, message) {
  if (error && (error.name === "ValidationError" || error.name === "CastError")) {
    return res.status(400).json({ success: false, message: "Invalid data provided" });
  }
  return res.status(500).json({ success: false, message });
}

// Owner id always comes from the authenticated request, never the body.
function getUserId(req) {
  return String(req.user?.id || req.user?._id || "");
}

/**
 * Opt-in pagination: only applied when the client sends page/limit, so
 * existing list contracts (bare arrays / full lists) are unchanged.
 * Returns { paginated, page, limit, skip } or { error } for bad input.
 */
function parsePagination(query = {}) {
  const hasPage = query.page !== undefined;
  const hasLimit = query.limit !== undefined;
  if (!hasPage && !hasLimit) {
    return { paginated: false, page: 1, limit: null, skip: 0 };
  }
  const page = hasPage ? Number(query.page) : 1;
  const limit = hasLimit ? Number(query.limit) : 20;
  if (
    !Number.isInteger(page) || page < 1 ||
    !Number.isInteger(limit) || limit < 1 || limit > 100
  ) {
    return { error: "Invalid pagination parameters (page >= 1, 1 <= limit <= 100)" };
  }
  return { paginated: true, page, limit, skip: (page - 1) * limit };
}

function paginationMeta(pagination, total) {
  return {
    page: pagination.page,
    limit: pagination.limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / pagination.limit)),
    hasNextPage: pagination.page * pagination.limit < total,
    hasPrevPage: pagination.page > 1,
  };
}

// Strip correct answers so they are never exposed before an attempt is
// submitted (list/get/update/create responses). Attempt submission is the
// only path that reveals them, after scoring on the server.
function sanitizeQuiz(quiz) {
  if (!quiz) return quiz;
  const plain = typeof quiz.toObject === "function" ? quiz.toObject() : { ...quiz };
  plain.questions = (plain.questions || []).map((q) => {
    const { correctAnswer, ...rest } = q;
    return rest;
  });
  return plain;
}

// Returns an error message string, or null when questions are valid.
function validateQuestions(questions) {
  if (questions === undefined) return null;
  if (!Array.isArray(questions)) return "questions must be an array";
  for (const q of questions) {
    if (!q || typeof q !== "object" || Array.isArray(q)) return "Invalid question entry";
    if (typeof q.question !== "string" || !q.question.trim()) return "Each question needs text";
    if (q.question.length > 1000) return "Question text is too long";
    if (
      !Array.isArray(q.options) || q.options.length < 2 ||
      q.options.some((o) => typeof o !== "string" || !o.trim())
    ) {
      return "Each question needs at least two non-empty options";
    }
    if (
      !Number.isInteger(q.correctAnswer) ||
      q.correctAnswer < 0 || q.correctAnswer >= q.options.length
    ) {
      return "correctAnswer must be a valid option index";
    }
    if (q.explanation !== undefined && typeof q.explanation !== "string") {
      return "Invalid explanation";
    }
  }
  return null;
}

// Build a date-range filter supporting either bound independently.
// Returns { filter } or { error: true }.
function buildDateRangeFilter(query = {}) {
  const { startDate, endDate } = query;
  const range = {};
  if (startDate !== undefined && startDate !== "") {
    const d = new Date(startDate);
    if (Number.isNaN(d.getTime())) return { error: true };
    range.$gte = d;
  }
  if (endDate !== undefined && endDate !== "") {
    const d = new Date(endDate);
    if (Number.isNaN(d.getTime())) return { error: true };
    range.$lte = d;
  }
  if (range.$gte && range.$lte && range.$lte < range.$gte) return { error: true };
  return Object.keys(range).length ? { filter: range } : {};
}

/**
 * @swagger
 * tags:
 *   - name: Authentication
 *     description: User authentication and management
 */

/**
 * @swagger
 * tags:
 *  - name: User
 *    description: User profile and search operations
 */

/**
 * @swagger
 * tags:
 * - name: Groups
 *   description: Study group and session operations
 */

/**
 * @swagger
 * tags:
 * - name: Music
 *   description: Music recommendation operations
 */

/**
 * @swagger
 * tags:
 * - name: AI Chat
 *   description: AI chatbot operations
 */

/**
 * @swagger
 * tags:
 * - name: Weather
 *   description: Weather data operations
 */

/**
 * @swagger
 * tags:
 * - name: Cities
 *   description: City suggestion operations
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 token:
 *                   type: string
 *       400:
 *         description: Missing required fields
 *       409:
 *         description: User already exists
 *       500:
 *         description: Server error
 */
exports.register = async (req, res) => {
  try {
    const ipCheck = registerIpLimiter.check(`ip:${getClientIp(req)}`);
    if (!ipCheck.allowed) {
      setRetryAfter(res, getRateLimitRetryAfter(ipCheck));
      return res.status(429).json({
        success: false,
        message: "Too many registration attempts. Please try again later.",
      });
    }
    registerIpLimiter.consume(`ip:${getClientIp(req)}`);

    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ success: false, message: errorMessages.missingRequiredFields });
    }
    if (name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid name or email" });
    }
    if (!isValidPassword(password)) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 8 and 128 characters.",
      });
    }

    const existingUser = await User.findOne({
      email: { $regex: new RegExp(`^${escapeRegex(email)}$`, "i") },
    });
    if (existingUser) {
      return res
        .status(409)
        .json({ success: false, message: errorMessages.userExists });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword });
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });
    res.status(201).json({
      success: true,
      message: successMessages.registrationSuccess,
      token,
    });
  } catch (error) {
    console.error("Registration error:", error);
    res
      .status(500)
      .json({ success: false, message: errorMessages.registrationFailed });
  }
};

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login a user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: User logged in successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 token:
 *                   type: string
 *       401:
 *         description: Invalid credentials
 *       500:
 *         description: Server error
 */
exports.login = async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    const ip = getClientIp(req);

    const ipCheck = loginIpLimiter.check(`ip:${ip}`);
    if (!ipCheck.allowed) {
      setRetryAfter(res, getRateLimitRetryAfter(ipCheck));
      return res.status(429).json({
        success: false,
        message: "Too many login attempts. Please try again later.",
      });
    }

    const accountKey = email ? `acct:${email}` : null;
    const accountIpKey = email ? `acctip:${email}:${ip}` : null;

    if (accountKey) {
      const accountCheck = loginAccountLimiter.check(accountKey);
      if (!accountCheck.allowed) {
        setRetryAfter(res, getRateLimitRetryAfter(accountCheck));
        return res.status(429).json({
          success: false,
          message: "Too many login attempts. Please try again later.",
        });
      }
    }
    if (accountIpKey) {
      const accountIpCheck = loginAccountIpLimiter.check(accountIpKey);
      if (!accountIpCheck.allowed) {
        setRetryAfter(res, getRateLimitRetryAfter(accountIpCheck));
        return res.status(429).json({
          success: false,
          message: "Too many login attempts. Please try again later.",
        });
      }
    }

    // Count this attempt toward the IP limiter.
    loginIpLimiter.consume(`ip:${ip}`);

    const user = email
      ? await User.findOne({
          email: { $regex: new RegExp(`^${escapeRegex(email)}$`, "i") },
        }).select("+password")
      : null;

    if (!user || !password || !(await bcrypt.compare(password, user.password))) {
      if (accountKey) loginAccountLimiter.consume(accountKey);
      if (accountIpKey) loginAccountIpLimiter.consume(accountIpKey);
      return res
        .status(401)
        .json({ success: false, message: errorMessages.invalidCredentials });
    }

    if (accountKey) loginAccountLimiter.reset(accountKey);
    if (accountIpKey) loginAccountIpLimiter.reset(accountIpKey);

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });
    res.json({ success: true, message: successMessages.loginSuccess, token });
  } catch (error) {
    console.error("Login error:", error);
    res
      .status(500)
      .json({ success: false, message: errorMessages.loginFailed });
  }
};

/**
 * @swagger
 * /api/profile/{userId}:
 *   get:
 *     summary: Get user profile by userId
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User's unique ID
 *     responses:
 *       200:
 *         description: Profile fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 user:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                     email:
 *                       type: string
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
exports.getProfile = async (req, res) => {
  try {
    const requestedUserId = req.params.userId || req.user.id;
    if (!isValidObjectId(requestedUserId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid user ID" });
    }

    // Ownership check: users may only access their own profile.
    if (String(requestedUserId) !== String(req.user.id)) {
      return res
        .status(403)
        .json({ success: false, message: "Forbidden" });
    }

    const user = await User.findById(req.user.id).select(
      "-password -passwordResetTokenHash -passwordResetExpires"
    );

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: errorMessages.userNotFound });
    }

    res.json({
      success: true,
      message: successMessages.profileRetrieved,
      user,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res
      .status(500)
      .json({ success: false, message: errorMessages.profileFetchFailed });
  }
};

/**
 * @swagger
 * /api/profile:
 *   put:
 *     summary: Update user profile
 *     tags: [User]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 user:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                     email:
 *                       type: string
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
exports.updateProfile = async (req, res) => {
  try {
    const allowedProfileFields = [
      "name",
      "avatar",
      "interests",
      "availableTimes",
      "courses",
      "mood",
    ];
    const raw = req.body && typeof req.body === "object" && !Array.isArray(req.body)
      ? req.body
      : {};
    const updateData = pickAllowedFields(raw, allowedProfileFields);

    // Basic type validation for allowlisted fields.
    if (updateData.name !== undefined && typeof updateData.name !== "string") {
      return res.status(400).json({ success: false, message: "Invalid profile data" });
    }
    if (updateData.avatar !== undefined && typeof updateData.avatar !== "string" && updateData.avatar !== null) {
      return res.status(400).json({ success: false, message: "Invalid profile data" });
    }
    if (updateData.mood !== undefined && typeof updateData.mood !== "string") {
      return res.status(400).json({ success: false, message: "Invalid profile data" });
    }
    for (const arrField of ["interests", "availableTimes", "courses"]) {
      if (updateData[arrField] !== undefined) {
        if (!Array.isArray(updateData[arrField]) || updateData[arrField].some((v) => typeof v !== "string")) {
          return res.status(400).json({ success: false, message: "Invalid profile data" });
        }
      }
    }

    // groups: schema stores Group ObjectIds the user belongs to. The
    // frontend historically sent display names and got fake success;
    // now validate honestly instead of silently ignoring the field.
    if (raw.groups !== undefined) {
      if (!Array.isArray(raw.groups) || raw.groups.some((g) => typeof g !== "string")) {
        return res.status(400).json({ success: false, message: "groups must be an array of group IDs" });
      }
      const groupIds = [...new Set(raw.groups.map((g) => g.trim()).filter(Boolean))];
      if (groupIds.some((g) => !isValidObjectId(g))) {
        return res.status(400).json({
          success: false,
          message: "groups must contain valid group IDs, not names",
        });
      }
      if (groupIds.length) {
        const owned = await Group.find({ _id: { $in: groupIds }, members: req.user.id }).select("_id");
        if (owned.length !== groupIds.length) {
          return res.status(400).json({
            success: false,
            message: "groups must be groups you belong to",
          });
        }
      }
      updateData.groups = groupIds;
    }

    const user = await User.findByIdAndUpdate(req.user.id, { $set: updateData }, {
      new: true,
      runValidators: true,
    }).select("-password -passwordResetTokenHash -passwordResetExpires");

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: errorMessages.userNotFound });
    }

    res.json({ success: true, message: successMessages.profileUpdated, user });
  } catch (error) {
    console.error("Update profile error:", error);
    res
      .status(500)
      .json({ success: false, message: errorMessages.updateProfileFailed });
  }
};

/**
 * @swagger
 * /api/search:
 *   get:
 *     summary: Search for profiles by name
 *     tags: [User]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Name query string for searching
 *     responses:
 *       200:
 *         description: Profiles found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 profiles:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       email:
 *                         type: string
 *       404:
 *         description: No profiles found
 *       500:
 *         description: Server error
 */
exports.searchProfiles = async (req, res) => {
  try {
    const query = String(req.query.q || "").trim();
    if (!query) {
      return res.json({ success: true, profiles: [] });
    }
    // Escape regex special chars to avoid unsafe patterns.
    const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const profiles = await User.find({
      name: new RegExp(safeQuery, "i"),
    }).select("name avatar courses _id");

    // Cap result size (sliced after fetch so query-chain usage is unchanged).
    const limitParam = Number(req.query.limit);
    const limit = Number.isInteger(limitParam) && limitParam >= 1 && limitParam <= 50 ? limitParam : 20;

    res.json({
      success: true,
      message: successMessages.searchProfilesSuccess,
      profiles: Array.isArray(profiles) ? profiles.slice(0, limit) : profiles,
    });
  } catch (error) {
    console.error("Search profiles error:", error);
    res
      .status(500)
      .json({ success: false, message: errorMessages.searchProfilesFailed });
  }
};

/**
 * @swagger
 * /api/groups:
 *   post:
 *     summary: Create a new study group
 *     tags: [Groups]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - members
 *               - course
 *             properties:
 *               members:
 *                 type: array
 *                 items:
 *                   type: string
 *               course:
 *                 type: string
 *     responses:
 *       201:
 *         description: Group created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 group:
 *                   type: object
 *                   properties:
 *                     members:
 *                       type: array
 *                       items:
 *                         type: string
 *                     course:
 *                       type: string
 *       500:
 *         description: Server error
 */
exports.createGroup = async (req, res) => {
  try {
    const { members, course } = req.body;
    if (!course || typeof course !== "string") {
      return res.status(400).json({ success: false, message: "Course is required" });
    }
    const memberIds = Array.isArray(members) ? members : [];
    const unique = [...new Set(memberIds.map((m) => String(m)))];
    // Ensure creator is included and all IDs are valid.
    unique.push(getUserId(req));
    const finalMembers = [...new Set(unique)];
    if (finalMembers.some((id) => !isValidObjectId(id))) {
      return res.status(400).json({ success: false, message: "Invalid member ID" });
    }

    // Referential integrity: every member must be an existing user.
    const existingCount = await User.countDocuments({ _id: { $in: finalMembers } });
    if (existingCount !== finalMembers.length) {
      return res.status(400).json({ success: false, message: "One or more members do not exist" });
    }

    const group = new Group({ members: finalMembers, course: course.trim(), createdBy: getUserId(req) });
    await group.save();

    // Keep the reverse User.groups references consistent.
    await User.updateMany(
      { _id: { $in: finalMembers } },
      { $addToSet: { groups: group._id } }
    );

    res
      .status(201)
      .json({ success: true, message: successMessages.groupCreated, group });
  } catch (error) {
    console.error("Create group error:", error);
    res
      .status(500)
      .json({ success: false, message: errorMessages.groupCreationFailed });
  }
};

exports.getGroups = async (req, res) => {
  try {
    const pagination = parsePagination(req.query || {});
    if (pagination.error) {
      return res.status(400).json({ success: false, message: pagination.error });
    }
    const filter = { members: getUserId(req) };
    let groups;
    if (pagination.paginated) {
      groups = await Group.find(filter)
        .sort({ createdAt: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit);
    } else {
      groups = await Group.find(filter);
    }
    // The frontend store commits the response body directly as the groups array.
    res.json(groups);
  } catch (error) {
    console.error("Get groups error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch groups" });
  }
};

function isGroupMember(group, userId) {
  return (group.members || []).some((m) => String(m) === String(userId));
}

// Shared loader: validates the id and membership (404 unknown, 403 non-member).
async function loadMemberGroup(req, res) {
  const { groupId } = req.params;
  if (!isValidObjectId(groupId)) {
    res.status(400).json({ success: false, message: "Invalid group ID" });
    return null;
  }
  const group = await Group.findById(groupId);
  if (!group) {
    res.status(404).json({ success: false, message: "Group not found" });
    return null;
  }
  if (!isGroupMember(group, getUserId(req))) {
    res.status(403).json({ success: false, message: "Forbidden" });
    return null;
  }
  return group;
}

exports.getGroupById = async (req, res) => {
  try {
    const group = await loadMemberGroup(req, res);
    if (!group) return;
    res.json({ success: true, group });
  } catch (error) {
    console.error("Get group error:", error);
    sendControllerError(res, error, "Failed to fetch group");
  }
};

exports.addGroupMember = async (req, res) => {
  try {
    const group = await loadMemberGroup(req, res);
    if (!group) return;

    const memberId = req.body?.userId || req.body?.memberId;
    if (!isValidObjectId(memberId)) {
      return res.status(400).json({ success: false, message: "Invalid member ID" });
    }
    if (isGroupMember(group, memberId)) {
      return res.status(409).json({ success: false, message: "User is already a group member" });
    }
    const target = await User.findById(memberId).select("_id");
    if (!target) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    group.members.push(memberId);
    await group.save();
    await User.updateOne({ _id: memberId }, { $addToSet: { groups: group._id } });

    res.status(200).json({ success: true, message: "Member added successfully", group });
  } catch (error) {
    console.error("Add group member error:", error);
    sendControllerError(res, error, "Failed to add group member");
  }
};

exports.removeGroupMember = async (req, res) => {
  try {
    const group = await loadMemberGroup(req, res);
    if (!group) return;

    const memberId = req.params.userId;
    if (!isValidObjectId(memberId)) {
      return res.status(400).json({ success: false, message: "Invalid member ID" });
    }
    if (!isGroupMember(group, memberId)) {
      return res.status(404).json({ success: false, message: "Member not found in group" });
    }
    // The creator cannot leave their own group dangling without an owner;
    // they may delete the group instead.
    if (group.createdBy && String(group.createdBy) === String(memberId)) {
      return res.status(400).json({ success: false, message: "Group creator cannot be removed" });
    }

    group.members = group.members.filter((m) => String(m) !== String(memberId));
    await group.save();
    await User.updateOne({ _id: memberId }, { $pull: { groups: group._id } });

    res.status(200).json({ success: true, message: "Member removed successfully", group });
  } catch (error) {
    console.error("Remove group member error:", error);
    sendControllerError(res, error, "Failed to remove group member");
  }
};

exports.deleteGroup = async (req, res) => {
  try {
    const group = await loadMemberGroup(req, res);
    if (!group) return;

    // Only the creator may delete; legacy groups without createdBy may be
    // deleted by any member.
    const userId = getUserId(req);
    if (group.createdBy && String(group.createdBy) !== userId) {
      return res.status(403).json({ success: false, message: "Only the group creator can delete this group" });
    }

    const memberIds = [...(group.members || [])];
    await Group.deleteOne({ _id: group._id });
    if (memberIds.length) {
      await User.updateMany(
        { _id: { $in: memberIds } },
        { $pull: { groups: group._id } }
      );
    }

    res.status(200).json({ success: true, message: "Group deleted successfully" });
  } catch (error) {
    console.error("Delete group error:", error);
    sendControllerError(res, error, "Failed to delete group");
  }
};

/**
 * @swagger
 * /api/groups/{groupId}/sessions:
 *   post:
 *     summary: Create a study session within a group
 *     tags: [Groups]
 *     parameters:
 *       - in: path
 *         name: groupId
 *         required: true
 *         schema:
 *           type: string
 *         description: Group ID to create session within
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - date
 *               - mood
 *             properties:
 *               date:
 *                 type: string
 *                 format: date
 *               mood:
 *                 type: string
 *     responses:
 *       200:
 *         description: Session created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 group:
 *                   type: object
 *                   properties:
 *                     members:
 *                       type: array
 *                       items:
 *                         type: string
 *                     course:
 *                       type: string
 *       404:
 *         description: Group not found
 *       500:
 *         description: Server error
 */
exports.createSession = async (req, res) => {
  try {
    const { date, mood, musicMood } = req.body || {};
    if (!date || Number.isNaN(new Date(date).getTime())) {
      return res.status(400).json({ success: false, message: "Valid date is required" });
    }
    const groupId = req.params.groupId;
    if (!isValidObjectId(groupId)) {
      return res.status(400).json({ success: false, message: "Invalid group ID" });
    }
    const group = await Group.findById(groupId);

    if (!group) {
      return res
        .status(404)
        .json({ success: false, message: "Group not found" });
    }

    const isMember = (group.members || []).some((m) => String(m) === String(req.user.id));
    if (!isMember) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    group.studySessions.push({ date, musicMood: musicMood || mood });
    await group.save();

    res.json({ success: true, message: successMessages.sessionCreated, group });
  } catch (error) {
    console.error("Create session error:", error);
    res
      .status(500)
      .json({ success: false, message: errorMessages.sessionCreationFailed });
  }
};

/**
 * @swagger
 * /api/music:
 *   get:
 *     summary: Get music recommendations based on search term
 *     tags: [Music]
 *     parameters:
 *       - in: query
 *         name: searchTerm
 *         required: false
 *         schema:
 *           type: string
 *         description: Term to search for music recommendations (default is "study")
 *     responses:
 *       200:
 *         description: Music recommendations retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 recommendations:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       artist:
 *                         type: string
 *                       image_url:
 *                         type: string
 *                       spotify_url:
 *                         type: string
 *       500:
 *         description: Server error when retrieving music recommendations
 */
exports.getMusic = async (req, res) => {
  if (!checkUpstreamLimit(req, res)) return;
  try {
    const searchTerm = req.query.searchTerm || "study"; // Use searchTerm instead of emotion
    const recommendations = await getMusicRecommendation(searchTerm); // Pass searchTerm instead of emotion

    res.json({
      success: true,
      message: successMessages.musicRecommendationSuccess,
      recommendations,
    });
  } catch (error) {
    console.error("Get music error:", error);
    res.status(500).json({
      success: false,
      message: errorMessages.musicRecommendationFailed,
    });
  }
};

/**
 * @swagger
 * /api/ai-chat:
 *   post:
 *     summary: Chat with AI service
 *     tags: [AI Chat]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - sessionId
 *               - message
 *             properties:
 *               sessionId:
 *                 type: string
 *               message:
 *                 type: string
 *     responses:
 *       200:
 *         description: AI chat response successfully retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 response:
 *                   type: string
 *       500:
 *         description: Server error when interacting with AI
 */
exports.aiChat = async (req, res) => {
  try {
    const validation = validateRequiredFields(req.body, ['sessionId', 'message']);
    if (validation) {
      return res.status(validation[0]).json(validation[1]);
    }
    const { sessionId, message } = req.body;
    if (
      typeof sessionId !== "string" ||
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 4000
    ) {
      return res.status(400).json({ success: false, message: "Invalid chat message" });
    }
    // Namespace history by user so a guessed/shared sessionId cannot
    // read or pollute another user's conversation.
    const aiResponse = await chatWithAI(`${req.user.id}:${sessionId}`, message);

    res.json({
      success: true,
      message: successMessages.aiChatResponseSuccess,
      response: aiResponse,
    });
  } catch (error) {
    console.error("AI chat error:", error);
    res.status(500).json({
      success: false,
      message: errorMessages.aiChatFailed,
      error: error.message || "Unknown error occurred",
    });
  }
};

/**
 * @swagger
 * /api/weather:
 *   get:
 *     summary: Get current weather data for a specific city
 *     tags: [Weather]
 *     parameters:
 *       - in: query
 *         name: city
 *         required: true
 *         schema:
 *           type: string
 *         description: Name of the city to get the weather data for
 *     responses:
 *       200:
 *         description: Weather data successfully retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     city:
 *                       type: string
 *                     temp:
 *                       type: number
 *                     condition:
 *                       type: string
 *       400:
 *         description: Missing city query parameter
 *       500:
 *         description: Server error when retrieving weather data
 */
exports.getWeather = async (req, res) => {
  if (!checkUpstreamLimit(req, res)) return;
  try {
    const city = req.query.city;
    if (!city) {
      return res
        .status(400)
        .json({ success: false, message: "City name is required" });
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;
    const response = await get(
      `https://api.openweathermap.org/data/2.5/weather`,
      {
        params: {
          q: city,
          appid: apiKey,
          units: "metric", // Converts temperature to Celsius
        },
      },
    );

    const { name, main, weather } = response.data;
    const weatherData = {
      city: name,
      temp: main.temp,
      condition: weather[0].main,
    };

    res.json({
      success: true,
      message: "Weather data retrieved successfully",
      data: weatherData,
    });
  } catch (error) {
    console.error("Error fetching weather data:", error.message);
    res
      .status(500)
      .json({ success: false, message: "Failed to retrieve weather data" });
  }
};

/**
 * @swagger
 * /api/cities:
 *   get:
 *     summary: Get city suggestions based on a search query
 *     tags: [Cities]
 *     parameters:
 *       - in: query
 *         name: query
 *         required: true
 *         schema:
 *           type: string
 *         description: Partial name of the city to get suggestions for
 *     responses:
 *       200:
 *         description: City suggestions successfully retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 cities:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       country:
 *                         type: string
 *                       state:
 *                         type: string
 *       400:
 *         description: Query parameter must be at least 2 characters long
 *       500:
 *         description: Server error when retrieving city suggestions
 */
exports.getCitySuggestions = async (req, res) => {
  if (!checkUpstreamLimit(req, res)) return;
  try {
    const query = req.query.query;
    if (!query || query.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Query must be at least 2 characters long",
      });
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;
    const response = await get(`https://api.openweathermap.org/geo/1.0/direct`, {
      params: {
        q: query,
        limit: 5, // Limit the number of suggestions returned
        appid: apiKey,
      },
    });

    const cities = response.data.map((city) => ({
      name: city.name,
      country: city.country,
      state: city.state,
    }));

    res.json({ success: true, cities });
  } catch (error) {
    console.error("Error fetching city suggestions:", error.message);
    res
      .status(500)
      .json({ success: false, message: "Failed to retrieve city suggestions" });
  }
};

const PASSWORD_RESET_TTL_MS = 15 * 60 * 1000;

function getClientIp(req) {
  const forwarded = req.headers?.["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || "unknown";
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hashResetToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

function generateResetToken() {
  return crypto.randomBytes(32).toString("hex");
}

function isValidPassword(password) {
  return typeof password === "string" && password.length >= 8 && password.length <= 128;
}

function buildPasswordResetUrl(token) {
  const base = (process.env.FRONTEND_URL || process.env.APP_URL || "http://localhost:8080").replace(/\/$/, "");
  return `${base}/forgot-password?token=${encodeURIComponent(token)}`;
}

function setRetryAfter(res, retryAfterSeconds) {
  if (retryAfterSeconds && Number.isFinite(retryAfterSeconds)) {
    res.set("Retry-After", String(Math.max(1, Math.ceil(retryAfterSeconds))));
  }
}

function getRateLimitRetryAfter(result, fallbackSeconds = 60) {
  return Math.max(1, Math.ceil(Number(result?.retryAfterSeconds) || fallbackSeconds));
}

// In-memory rate limiting (per process). Suitable for single-instance/dev.
// Multi-instance production should use a shared store (e.g. Redis) behind the same interface.
// Upstream API-key endpoints (weather/cities/music): throttle per IP
// (and per user for music) so the shared keys cannot be drained.
const upstreamIpLimiter = createRateLimiter({
  name: "upstream-ip",
  windowMs: 15 * 60 * 1000,
  max: 60,
  blockMs: 15 * 60 * 1000,
  maxKeys: 10000,
});

function checkUpstreamLimit(req, res) {
  const key = req.user?.id ? `user:${req.user.id}` : `ip:${getClientIp(req)}`;
  const check = upstreamIpLimiter.check(key);
  if (!check.allowed) {
    setRetryAfter(res, getRateLimitRetryAfter(check));
    res.status(429).json({
      success: false,
      message: "Too many requests. Please try again later.",
    });
    return false;
  }
  upstreamIpLimiter.consume(key);
  return true;
}

const registerIpLimiter = createRateLimiter({
  name: "register-ip",
  windowMs: 15 * 60 * 1000,
  max: 20,
  blockMs: 15 * 60 * 1000,
  maxKeys: 10000,
});
const loginIpLimiter = createRateLimiter({
  name: "login-ip",
  windowMs: 15 * 60 * 1000,
  max: 30,
  blockMs: 15 * 60 * 1000,
  maxKeys: 10000,
});
const loginAccountLimiter = createRateLimiter({
  name: "login-account",
  windowMs: 15 * 60 * 1000,
  max: 10,
  blockMs: 15 * 60 * 1000,
  maxKeys: 10000,
});
const loginAccountIpLimiter = createRateLimiter({
  name: "login-account-ip",
  windowMs: 15 * 60 * 1000,
  max: 10,
  blockMs: 15 * 60 * 1000,
  maxKeys: 10000,
});
const passwordResetIpLimiter = createRateLimiter({
  name: "password-reset-ip",
  windowMs: 15 * 60 * 1000,
  max: 10,
  blockMs: 15 * 60 * 1000,
  maxKeys: 10000,
});
const passwordResetEmailIpLimiter = createRateLimiter({
  name: "password-reset-email-ip",
  windowMs: 15 * 60 * 1000,
  max: 5,
  blockMs: 15 * 60 * 1000,
  maxKeys: 10000,
});
const passwordResetEmailLimiter = createRateLimiter({
  name: "password-reset-email",
  windowMs: 60 * 60 * 1000,
  max: 5,
  blockMs: 60 * 60 * 1000,
  maxKeys: 10000,
});

/**
 * @swagger
 * /api/auth/verify-email:
 *   post:
 *     summary: Request a password reset link
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: Generic success response (no account enumeration)
 *       429:
 *         description: Too many requests
 *       500:
 *         description: Server or email configuration error
 */
const resetRequestLocks = new Map();

async function withResetRequestLock(key, fn) {
  const previous = resetRequestLocks.get(key) || Promise.resolve();
  let release;
  const current = new Promise((resolve) => {
    release = resolve;
  });
  resetRequestLocks.set(key, previous.then(() => current));
  await previous;
  try {
    return await fn();
  } finally {
    release();
    if (resetRequestLocks.get(key) === current) {
      resetRequestLocks.delete(key);
    }
  }
}

exports.verifyEmail = async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const ip = getClientIp(req);
    const ipKey = `ip:${ip}`;
    const emailIpKey = `emailip:${email}:${ip}`;
    const emailKey = `email:${email}`;

    const ipCheck = passwordResetIpLimiter.check(ipKey);
    if (!ipCheck.allowed) {
      setRetryAfter(res, getRateLimitRetryAfter(ipCheck));
      return res.status(429).json({
        success: false,
        message: "Too many password reset requests. Please try again later.",
      });
    }
    const emailIpCheck = passwordResetEmailIpLimiter.check(emailIpKey);
    if (!emailIpCheck.allowed) {
      setRetryAfter(res, getRateLimitRetryAfter(emailIpCheck));
      return res.status(429).json({
        success: false,
        message: "Too many password reset requests. Please try again later.",
      });
    }
    const emailCheck = passwordResetEmailLimiter.check(emailKey);
    if (!emailCheck.allowed) {
      setRetryAfter(res, getRateLimitRetryAfter(emailCheck));
      return res.status(429).json({
        success: false,
        message: "Too many password reset requests. Please try again later.",
      });
    }

    // Consume limits before doing work (prevents abuse).
    passwordResetIpLimiter.consume(ipKey);
    passwordResetEmailIpLimiter.consume(emailIpKey);
    passwordResetEmailLimiter.consume(emailKey);

    if (!isEmailConfigured()) {
      return res.status(503).json({
        success: false,
        message:
          "Password reset email service is not configured. Please contact support.",
      });
    }

    await withResetRequestLock(emailKey, async () => {
      const user = await User.findOne({
        email: { $regex: new RegExp(`^${escapeRegex(email)}$`, "i") },
      }).select("+passwordResetTokenHash +passwordResetExpires");

      if (!user) {
        return;
      }

      const rawToken = generateResetToken();
      const tokenHash = hashResetToken(rawToken);
      const expiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MS);

      // Atomic update invalidates previous token and avoids concurrent stale writes.
      await User.updateOne(
        { _id: user._id },
        { $set: { passwordResetTokenHash: tokenHash, passwordResetExpires: expiresAt } }
      );

      const resetUrl = buildPasswordResetUrl(rawToken);
      try {
        await sendPasswordResetEmail({
          to: user.email,
          resetUrl,
          expiresInMinutes: Math.round(PASSWORD_RESET_TTL_MS / 60000),
        });
      } catch (emailError) {
        // Do not leave a token the user never received.
        await User.updateOne(
          { _id: user._id, passwordResetTokenHash: tokenHash },
          { $set: { passwordResetTokenHash: null, passwordResetExpires: null } }
        );
        throw emailError;
      }
    });

    // Generic response to avoid account enumeration.
    return res.status(200).json({
      success: true,
      message:
        "If an account with that email exists, a password reset link has been sent.",
    });
  } catch (error) {
    console.error("Password reset request error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to process password reset request.",
    });
  }
};

/**
 * @swagger
 * /api/auth/reset-password:
 *   post:
 *     summary: Reset password using a secure reset token
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *               - newPassword
 *             properties:
 *               token:
 *                 type: string
 *               newPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Password reset successfully
 *       400:
 *         description: Invalid or expired token / invalid password
 *       500:
 *         description: Server error
 */
exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body || {};

    if (!token || typeof token !== "string") {
      return res.status(400).json({
        success: false,
        message: "A valid reset token is required.",
      });
    }

    if (!isValidPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 8 and 128 characters.",
      });
    }

    const tokenHash = hashResetToken(token);
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Atomic consume: only one concurrent request can succeed for the same token.
    const user = await User.findOneAndUpdate(
      {
        passwordResetTokenHash: tokenHash,
        passwordResetExpires: { $gt: new Date() },
      },
      {
        $set: {
          password: hashedPassword,
          passwordResetTokenHash: null,
          passwordResetExpires: null,
        },
      },
      { new: false }
    );

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "This password reset link is invalid or has expired.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Password reset successfully.",
    });
  } catch (error) {
    console.error("Password reset error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while resetting password.",
    });
  }
};

exports.createStudyMaterial = async (req, res) => {
  try {
    const validation = validateRequiredFields(req.body, ['title']);
    if (validation) {
      return res.status(validation[0]).json(validation[1]);
    }
    const { title, description, category, content, fileUrl, tags } = req.body;
    const userId = getUserId(req);
    if (tags !== undefined && (!Array.isArray(tags) || tags.some((t) => typeof t !== "string"))) {
      return res.status(400).json({ success: false, message: "tags must be an array of strings" });
    }

    const material = new StudyMaterial({
      userId,
      title,
      description,
      category,
      content,
      fileUrl,
      tags,
    });

    await material.save();

    res.status(201).json({
      success: true,
      message: "Study material created successfully",
      material,
    });
  } catch (error) {
    console.error("Error creating study material:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.getStudyMaterials = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { category } = req.query;
    const pagination = parsePagination(req.query || {});
    if (pagination.error) {
      return res.status(400).json({ success: false, message: pagination.error });
    }

    const filter = { userId };
    if (category && category !== "All") {
      filter.category = category;
    }

    let query = StudyMaterial.find(filter).sort({ createdAt: -1 });
    let total;
    if (pagination.paginated) {
      total = await StudyMaterial.countDocuments(filter);
      query = query.skip(pagination.skip).limit(pagination.limit);
    }
    const materials = await query;

    res.status(200).json({
      success: true,
      materials,
      ...(pagination.paginated ? { pagination: paginationMeta(pagination, total) } : {}),
    });
  } catch (error) {
    console.error("Error fetching study materials:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.getStudyMaterialById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid material ID" });
    }
    const material = await StudyMaterial.findOne({ _id: id, userId: getUserId(req) });
    if (!material) {
      return res.status(404).json({ success: false, message: "Material not found" });
    }
    res.status(200).json({ success: true, material });
  } catch (error) {
    console.error("Error fetching study material:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.updateStudyMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid material ID" });
    }
    const updates = pickAllowedFields(req.body || {}, [
      "title",
      "description",
      "category",
      "content",
      "fileUrl",
      "tags",
    ]);

    const material = await StudyMaterial.findOneAndUpdate(
      { _id: id, userId },
      { $set: { ...updates, updatedAt: Date.now() } },
      { new: true, runValidators: true },
    );

    if (!material) {
      return res
        .status(404)
        .json({ success: false, message: "Material not found" });
    }

    res.status(200).json({
      success: true,
      message: "Material updated successfully",
      material,
    });
  } catch (error) {
    console.error("Error updating study material:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.deleteStudyMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid material ID" });
    }

    const material = await StudyMaterial.findOneAndDelete({ _id: id, userId });

    if (!material) {
      return res
        .status(404)
        .json({ success: false, message: "Material not found" });
    }

    res.status(200).json({
      success: true,
      message: "Material deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting study material:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.createQuiz = async (req, res) => {
  try {
    const validation = validateRequiredFields(req.body, ['title']);
    if (validation) {
      return res.status(validation[0]).json(validation[1]);
    }
    const { title, description, category, questions } = req.body;
    const userId = getUserId(req);

    const questionsError = validateQuestions(questions);
    if (questionsError) {
      return res.status(400).json({ success: false, message: questionsError });
    }

    const quiz = new Quiz({
      userId,
      title,
      description,
      category,
      questions: questions || [],
    });

    await quiz.save();

    res.status(201).json({
      success: true,
      message: "Quiz created successfully",
      quiz: sanitizeQuiz(quiz),
    });
  } catch (error) {
    console.error("Error creating quiz:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.getQuizzes = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { category } = req.query;
    const pagination = parsePagination(req.query || {});
    if (pagination.error) {
      return res.status(400).json({ success: false, message: pagination.error });
    }

    const filter = { userId };
    if (category && category !== "All") {
      filter.category = category;
    }

    let query = Quiz.find(filter).sort({ createdAt: -1 });
    let total;
    if (pagination.paginated) {
      total = await Quiz.countDocuments(filter);
      query = query.skip(pagination.skip).limit(pagination.limit);
    }
    const quizzes = await query;

    res.status(200).json({
      success: true,
      // Correct answers are stripped until an attempt is submitted.
      quizzes: quizzes.map(sanitizeQuiz),
      ...(pagination.paginated ? { pagination: paginationMeta(pagination, total) } : {}),
    });
  } catch (error) {
    console.error("Error fetching quizzes:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.getQuizById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid quiz ID" });
    }
    const quiz = await Quiz.findOne({ _id: id, userId: getUserId(req) });
    if (!quiz) {
      return res.status(404).json({ success: false, message: "Quiz not found" });
    }
    res.status(200).json({ success: true, quiz: sanitizeQuiz(quiz) });
  } catch (error) {
    console.error("Error fetching quiz:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.updateQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid quiz ID" });
    }
    const updates = pickAllowedFields(req.body || {}, [
      "title",
      "description",
      "category",
      "questions",
    ]);
    if (updates.questions !== undefined) {
      const questionsError = validateQuestions(updates.questions);
      if (questionsError) {
        return res.status(400).json({ success: false, message: questionsError });
      }
    }

    const quiz = await Quiz.findOneAndUpdate(
      { _id: id, userId: getUserId(req) },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!quiz) {
      return res.status(404).json({ success: false, message: "Quiz not found" });
    }

    res.status(200).json({
      success: true,
      message: "Quiz updated successfully",
      quiz: sanitizeQuiz(quiz),
    });
  } catch (error) {
    console.error("Error updating quiz:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.submitQuizAttempt = async (req, res) => {
  try {
    const { id } = req.params;
    const { score, totalQuestions, answers } = req.body || {};
    const userId = getUserId(req);

    // Preferred path: client sends chosen option indexes and the server
    // scores against stored correct answers (never client-supplied score).
    const hasAnswers = answers !== undefined;
    if (!hasAnswers) {
      // Legacy path: validate the self-reported pair before any DB work.
      if (
        !Number.isInteger(score) ||
        !Number.isInteger(totalQuestions) ||
        totalQuestions <= 0 ||
        score < 0 ||
        score > totalQuestions
      ) {
        return res.status(400).json({ success: false, message: "Invalid quiz attempt" });
      }
    } else if (
      !Array.isArray(answers) ||
      answers.some((a) => a !== null && !Number.isInteger(a))
    ) {
      return res.status(400).json({ success: false, message: "Invalid quiz attempt answers" });
    }

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid quiz ID" });
    }

    // Ownership check: only quiz owner can record attempts.
    const quiz = await Quiz.findOne({ _id: id, userId });

    if (!quiz) {
      return res
        .status(404)
        .json({ success: false, message: "Quiz not found" });
    }

    const questions = quiz.questions || [];
    let finalScore = score;
    let finalTotal = totalQuestions;
    let result = null;

    if (hasAnswers) {
      if (answers.length !== questions.length) {
        return res.status(400).json({ success: false, message: "answers must match the number of questions" });
      }
      finalTotal = questions.length;
      finalScore = 0;
      const results = questions.map((q, index) => {
        const yourAnswer = answers[index];
        const isCorrect = yourAnswer === q.correctAnswer;
        if (isCorrect) finalScore += 1;
        return {
          index,
          yourAnswer,
          correctAnswer: q.correctAnswer,
          isCorrect,
          explanation: q.explanation || "",
        };
      });
      result = {
        score: finalScore,
        totalQuestions: finalTotal,
        correctAnswers: questions.map((q) => q.correctAnswer),
        results,
      };
    } else if (questions.length > 0 && totalQuestions !== questions.length) {
      return res.status(400).json({ success: false, message: "totalQuestions must match the number of questions" });
    }

    const now = new Date();
    quiz.attempts.push({
      userId,
      score: finalScore,
      totalQuestions: finalTotal,
      attemptedAt: now,
      completedAt: now,
    });

    await quiz.save();

    res.status(200).json({
      success: true,
      message: "Quiz attempt recorded",
      // Full quiz (including answers) is returned only here, after the
      // attempt has been scored and recorded on the server.
      quiz,
      score: finalScore,
      totalQuestions: finalTotal,
      ...(result ? { result } : {}),
    });
  } catch (error) {
    console.error("Error submitting quiz attempt:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.deleteQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid quiz ID" });
    }

    const quiz = await Quiz.findOneAndDelete({ _id: id, userId });

    if (!quiz) {
      return res
        .status(404)
        .json({ success: false, message: "Quiz not found" });
    }

    res.status(200).json({
      success: true,
      message: "Quiz deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting quiz:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.logStudySession = async (req, res) => {
  try {
    const validation = validateRequiredFields(req.body, ['subject', 'duration']);
    if (validation) {
      return res.status(validation[0]).json(validation[1]);
    }
    const { subject, duration, notes, productivity, date } = req.body;
    const userId = getUserId(req);
    if (
      typeof duration !== "number" ||
      !Number.isFinite(duration) ||
      duration <= 0 ||
      (productivity !== undefined &&
        (typeof productivity !== "number" || productivity < 1 || productivity > 5)) ||
      (date !== undefined && Number.isNaN(new Date(date).getTime()))
    ) {
      return res.status(400).json({ success: false, message: "Invalid study session data" });
    }

    const session = new StudySession({
      userId,
      subject,
      duration,
      notes,
      productivity,
      ...(date !== undefined ? { date: new Date(date) } : {}),
    });

    await session.save();

    res.status(201).json({
      success: true,
      message: "Study session logged successfully",
      session,
    });
  } catch (error) {
    console.error("Error logging study session:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.getStudySessions = async (req, res) => {
  try {
    const userId = getUserId(req);
    const pagination = parsePagination(req.query || {});
    if (pagination.error) {
      return res.status(400).json({ success: false, message: pagination.error });
    }

    const range = buildDateRangeFilter(req.query || {});
    if (range.error) {
      return res.status(400).json({ success: false, message: "Invalid date range" });
    }

    const filter = { userId };
    if (range.filter) filter.date = range.filter;

    let query = StudySession.find(filter).sort({ date: -1 });
    let total;
    let totalDuration;
    if (pagination.paginated) {
      total = await StudySession.countDocuments(filter);
      const agg = await StudySession.aggregate([
        { $match: filter },
        { $group: { _id: null, totalDuration: { $sum: "$duration" } } },
      ]);
      totalDuration = agg.length ? agg[0].totalDuration : 0;
      query = query.skip(pagination.skip).limit(pagination.limit);
    }
    const sessions = await query;
    if (!pagination.paginated) {
      totalDuration = sessions.reduce((sum, s) => sum + (Number(s.duration) || 0), 0);
    }

    res.status(200).json({
      success: true,
      sessions,
      totalDuration,
      ...(pagination.paginated ? { pagination: paginationMeta(pagination, total) } : {}),
    });
  } catch (error) {
    console.error("Error fetching study sessions:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.getStudySessionById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid session ID" });
    }
    const session = await StudySession.findOne({ _id: id, userId: getUserId(req) });
    if (!session) {
      return res.status(404).json({ success: false, message: "Study session not found" });
    }
    res.status(200).json({ success: true, session });
  } catch (error) {
    console.error("Error fetching study session:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.updateStudySession = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid session ID" });
    }
    const updates = pickAllowedFields(req.body || {}, [
      "subject",
      "duration",
      "date",
      "notes",
      "productivity",
    ]);
    if (
      (updates.duration !== undefined &&
        (typeof updates.duration !== "number" || !Number.isFinite(updates.duration) || updates.duration <= 0)) ||
      (updates.productivity !== undefined &&
        (typeof updates.productivity !== "number" || updates.productivity < 1 || updates.productivity > 5)) ||
      (updates.date !== undefined && Number.isNaN(new Date(updates.date).getTime()))
    ) {
      return res.status(400).json({ success: false, message: "Invalid study session data" });
    }
    if (updates.date !== undefined) updates.date = new Date(updates.date);

    const session = await StudySession.findOneAndUpdate(
      { _id: id, userId: getUserId(req) },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!session) {
      return res.status(404).json({ success: false, message: "Study session not found" });
    }
    res.status(200).json({ success: true, message: "Study session updated successfully", session });
  } catch (error) {
    console.error("Error updating study session:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.deleteStudySession = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid session ID" });
    }
    const session = await StudySession.findOneAndDelete({ _id: id, userId: getUserId(req) });
    if (!session) {
      return res.status(404).json({ success: false, message: "Study session not found" });
    }
    res.status(200).json({ success: true, message: "Study session deleted successfully" });
  } catch (error) {
    console.error("Error deleting study session:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.createGoal = async (req, res) => {
  try {
    const validation = validateRequiredFields(req.body, ['title', 'targetDate']);
    if (validation) {
      return res.status(validation[0]).json(validation[1]);
    }
    const { title, description, targetDate, category, progress, completed } = req.body;
    const userId = getUserId(req);
    if (
      (progress !== undefined &&
        (typeof progress !== "number" || !Number.isFinite(progress) || progress < 0 || progress > 100)) ||
      (completed !== undefined && typeof completed !== "boolean")
    ) {
      return res.status(400).json({ success: false, message: "Invalid goal data" });
    }

    const goal = new Goal({
      userId,
      title,
      description,
      targetDate,
      category,
      ...(progress !== undefined ? { progress } : {}),
      ...(completed !== undefined ? { completed } : {}),
    });

    await goal.save();

    res.status(201).json({
      success: true,
      message: "Goal created successfully",
      goal,
    });
  } catch (error) {
    console.error("Error creating goal:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.getGoals = async (req, res) => {
  try {
    const userId = getUserId(req);
    const pagination = parsePagination(req.query || {});
    if (pagination.error) {
      return res.status(400).json({ success: false, message: pagination.error });
    }
    const filter = { userId };

    let query = Goal.find(filter).sort({ createdAt: -1 });
    let total;
    if (pagination.paginated) {
      total = await Goal.countDocuments(filter);
      query = query.skip(pagination.skip).limit(pagination.limit);
    }
    const goals = await query;

    res.status(200).json({
      success: true,
      goals,
      ...(pagination.paginated ? { pagination: paginationMeta(pagination, total) } : {}),
    });
  } catch (error) {
    console.error("Error fetching goals:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.getGoalById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid goal ID" });
    }
    const goal = await Goal.findOne({ _id: id, userId: getUserId(req) });
    if (!goal) {
      return res.status(404).json({ success: false, message: "Goal not found" });
    }
    res.status(200).json({ success: true, goal });
  } catch (error) {
    console.error("Error fetching goal:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.updateGoal = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid goal ID" });
    }
    const updates = pickAllowedFields(req.body || {}, [
      "title",
      "description",
      "targetDate",
      "progress",
      "completed",
      "category",
    ]);

    const goal = await Goal.findOneAndUpdate(
      { _id: id, userId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!goal) {
      return res
        .status(404)
        .json({ success: false, message: "Goal not found" });
    }

    res.status(200).json({
      success: true,
      message: "Goal updated successfully",
      goal,
    });
  } catch (error) {
    console.error("Error updating goal:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.deleteGoal = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid goal ID" });
    }

    const goal = await Goal.findOneAndDelete({ _id: id, userId });

    if (!goal) {
      return res
        .status(404)
        .json({ success: false, message: "Goal not found" });
    }

    res.status(200).json({
      success: true,
      message: "Goal deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting goal:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      startDate,
      endDate,
      category,
      color,
      allDay,
      reminders,
    } = req.body || {};
    const userId = req.user.id;

    if (
      !title ||
      typeof title !== "string" ||
      !startDate ||
      !endDate ||
      Number.isNaN(new Date(startDate).getTime()) ||
      Number.isNaN(new Date(endDate).getTime()) ||
      new Date(endDate) < new Date(startDate)
    ) {
      return res.status(400).json({ success: false, message: "Invalid event data" });
    }

    const event = new Event({
      userId,
      title,
      description,
      startDate,
      endDate,
      category,
      color,
      allDay,
      reminders,
    });

    await event.save();

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      event,
    });
  } catch (error) {
    console.error("Error creating event:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.getEvents = async (req, res) => {
  try {
    const userId = getUserId(req);
    const pagination = parsePagination(req.query || {});
    if (pagination.error) {
      return res.status(400).json({ success: false, message: pagination.error });
    }

    const range = buildDateRangeFilter(req.query || {});
    if (range.error) {
      return res.status(400).json({ success: false, message: "Invalid date range" });
    }

    const filter = { userId };
    if (range.filter) filter.startDate = range.filter;

    let query = Event.find(filter).sort({ startDate: 1 });
    let total;
    if (pagination.paginated) {
      total = await Event.countDocuments(filter);
      query = query.skip(pagination.skip).limit(pagination.limit);
    }
    const events = await query;

    res.status(200).json({
      success: true,
      events,
      ...(pagination.paginated ? { pagination: paginationMeta(pagination, total) } : {}),
    });
  } catch (error) {
    console.error("Error fetching events:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid event ID" });
    }
    const event = await Event.findOne({ _id: id, userId: getUserId(req) });
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }
    res.status(200).json({ success: true, event });
  } catch (error) {
    console.error("Error fetching event:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid event ID" });
    }
    const updates = pickAllowedFields(req.body || {}, [
      "title",
      "description",
      "startDate",
      "endDate",
      "category",
      "color",
      "allDay",
      "reminders",
    ]);

    // Validate dates, including the merged range with the stored record
    // (update validators alone cannot check cross-field ranges).
    const hasStart = updates.startDate !== undefined;
    const hasEnd = updates.endDate !== undefined;
    if (
      (hasStart && Number.isNaN(new Date(updates.startDate).getTime())) ||
      (hasEnd && Number.isNaN(new Date(updates.endDate).getTime()))
    ) {
      return res.status(400).json({ success: false, message: "Invalid event data" });
    }
    if (hasStart || hasEnd) {
      const existing = await Event.findOne({ _id: id, userId: getUserId(req) }).select("startDate endDate");
      if (!existing) {
        return res.status(404).json({ success: false, message: "Event not found" });
      }
      const mergedStart = hasStart ? new Date(updates.startDate) : existing.startDate;
      const mergedEnd = hasEnd ? new Date(updates.endDate) : existing.endDate;
      if (new Date(mergedEnd) < new Date(mergedStart)) {
        return res.status(400).json({ success: false, message: "Invalid event data" });
      }
    }

    const event = await Event.findOneAndUpdate(
      { _id: id, userId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      event,
    });
  } catch (error) {
    console.error("Error updating event:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid event ID" });
    }

    const event = await Event.findOneAndDelete({ _id: id, userId });

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: "Event not found" });
    }

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting event:", error);
    sendControllerError(res, error, "Server error");
  }
};
