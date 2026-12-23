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

    res.json({
      success: true,
      message: successMessages.searchProfilesSuccess,
      profiles,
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
    unique.push(String(req.user.id));
    const finalMembers = [...new Set(unique)];
    if (finalMembers.some((id) => !isValidObjectId(id))) {
      return res.status(400).json({ success: false, message: "Invalid member ID" });
    }

    const group = new Group({ members: finalMembers, course: course.trim() });
    await group.save();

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
    const groups = await Group.find({ members: req.user.id });
    // The frontend store commits the response body directly as the groups array.
    res.json(groups);
  } catch (error) {
    console.error("Get groups error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch groups" });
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
    const userId = req.user.id;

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
    const userId = req.user.id;
    const { category } = req.query;

    const filter = { userId };
    if (category && category !== "All") {
      filter.category = category;
    }

    const materials = await StudyMaterial.find(filter).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      materials,
    });
  } catch (error) {
    console.error("Error fetching study materials:", error);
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
    const userId = req.user.id;

    const quiz = new Quiz({
      userId,
      title,
      description,
      category,
      questions,
    });

    await quiz.save();

    res.status(201).json({
      success: true,
      message: "Quiz created successfully",
      quiz,
    });
  } catch (error) {
    console.error("Error creating quiz:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.getQuizzes = async (req, res) => {
  try {
    const userId = req.user.id;
    const { category } = req.query;

    const filter = { userId };
    if (category && category !== "All") {
      filter.category = category;
    }

    const quizzes = await Quiz.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      quizzes,
    });
  } catch (error) {
    console.error("Error fetching quizzes:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.submitQuizAttempt = async (req, res) => {
  try {
    const { id } = req.params;
    const { score, totalQuestions } = req.body || {};
    const userId = req.user.id;
    if (
      !Number.isInteger(score) ||
      !Number.isInteger(totalQuestions) ||
      totalQuestions <= 0 ||
      score < 0 ||
      score > totalQuestions
    ) {
      return res.status(400).json({ success: false, message: "Invalid quiz attempt" });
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

    quiz.attempts.push({
      userId,
      score,
      totalQuestions,
      completedAt: new Date(),
    });

    await quiz.save();

    res.status(200).json({
      success: true,
      message: "Quiz attempt recorded",
      quiz,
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
    const { subject, duration, notes, productivity } = req.body;
    const userId = req.user.id;
    if (
      typeof duration !== "number" ||
      !Number.isFinite(duration) ||
      duration <= 0 ||
      (productivity !== undefined &&
        (typeof productivity !== "number" || productivity < 1 || productivity > 5))
    ) {
      return res.status(400).json({ success: false, message: "Invalid study session data" });
    }

    const session = new StudySession({
      userId,
      subject,
      duration,
      notes,
      productivity,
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
    const userId = req.user.id;
    const { startDate, endDate } = req.query;

    const filter = { userId };

    if (startDate && endDate) {
      if (Number.isNaN(new Date(startDate).getTime()) || Number.isNaN(new Date(endDate).getTime())) {
        return res.status(400).json({ success: false, message: "Invalid date range" });
      }
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const sessions = await StudySession.find(filter).sort({ date: -1 });

    res.status(200).json({
      success: true,
      sessions,
    });
  } catch (error) {
    console.error("Error fetching study sessions:", error);
    sendControllerError(res, error, "Server error");
  }
};

exports.createGoal = async (req, res) => {
  try {
    const validation = validateRequiredFields(req.body, ['title', 'targetDate']);
    if (validation) {
      return res.status(validation[0]).json(validation[1]);
    }
    const { title, description, targetDate, category } = req.body;
    const userId = req.user.id;

    const goal = new Goal({
      userId,
      title,
      description,
      targetDate,
      category,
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
    const userId = req.user.id;
    const goals = await Goal.find({ userId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      goals,
    });
  } catch (error) {
    console.error("Error fetching goals:", error);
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
    const userId = req.user.id;
    const { startDate, endDate } = req.query;

    const filter = { userId };

    if (startDate && endDate) {
      if (Number.isNaN(new Date(startDate).getTime()) || Number.isNaN(new Date(endDate).getTime())) {
        return res.status(400).json({ success: false, message: "Invalid date range" });
      }
      filter.startDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const events = await Event.find(filter).sort({ startDate: 1 });

    res.status(200).json({
      success: true,
      events,
    });
  } catch (error) {
    console.error("Error fetching events:", error);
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
