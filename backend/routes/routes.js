const express = require("express");
const controller = require("../controllers/controllers");
const authMiddleware = require("../middleware/middleware");

const router = express.Router();

router.post("/auth/register", controller.register);
router.post("/auth/login", controller.login);
router.post("/auth/verify-email", controller.verifyEmail);
router.post("/auth/reset-password", controller.resetPassword);
router.get("/profile/:userId?", authMiddleware, controller.getProfile);
router.put("/profile", authMiddleware, controller.updateProfile);
router.get("/search", authMiddleware, controller.searchProfiles);
router.get("/weather", controller.getWeather);
router.get("/groups", authMiddleware, controller.getGroups);
router.post("/groups", authMiddleware, controller.createGroup);
router.get("/groups/:groupId", authMiddleware, controller.getGroupById);
router.delete("/groups/:groupId", authMiddleware, controller.deleteGroup);
router.post("/groups/:groupId/members", authMiddleware, controller.addGroupMember);
router.delete(
  "/groups/:groupId/members/:userId",
  authMiddleware,
  controller.removeGroupMember,
);
router.post(
  "/groups/:groupId/sessions",
  authMiddleware,
  controller.createSession,
);
router.get("/cities", controller.getCitySuggestions);
router.get("/music", authMiddleware, controller.getMusic);
router.post("/ai-chat", authMiddleware, controller.aiChat);

router.post("/study-materials", authMiddleware, controller.createStudyMaterial);
router.get("/study-materials", authMiddleware, controller.getStudyMaterials);
router.get(
  "/study-materials/:id",
  authMiddleware,
  controller.getStudyMaterialById,
);
router.put(
  "/study-materials/:id",
  authMiddleware,
  controller.updateStudyMaterial,
);
router.delete(
  "/study-materials/:id",
  authMiddleware,
  controller.deleteStudyMaterial,
);

router.post("/quizzes", authMiddleware, controller.createQuiz);
router.get("/quizzes", authMiddleware, controller.getQuizzes);
router.get("/quizzes/:id", authMiddleware, controller.getQuizById);
router.put("/quizzes/:id", authMiddleware, controller.updateQuiz);
router.post(
  "/quizzes/:id/attempt",
  authMiddleware,
  controller.submitQuizAttempt,
);
router.delete("/quizzes/:id", authMiddleware, controller.deleteQuiz);

router.post("/study-sessions", authMiddleware, controller.logStudySession);
router.get("/study-sessions", authMiddleware, controller.getStudySessions);
router.get("/study-sessions/:id", authMiddleware, controller.getStudySessionById);
router.put("/study-sessions/:id", authMiddleware, controller.updateStudySession);
router.delete(
  "/study-sessions/:id",
  authMiddleware,
  controller.deleteStudySession,
);

router.post("/goals", authMiddleware, controller.createGoal);
router.get("/goals", authMiddleware, controller.getGoals);
router.get("/goals/:id", authMiddleware, controller.getGoalById);
router.put("/goals/:id", authMiddleware, controller.updateGoal);
router.delete("/goals/:id", authMiddleware, controller.deleteGoal);

router.post("/events", authMiddleware, controller.createEvent);
router.get("/events", authMiddleware, controller.getEvents);
router.get("/events/:id", authMiddleware, controller.getEventById);
router.put("/events/:id", authMiddleware, controller.updateEvent);
router.delete("/events/:id", authMiddleware, controller.deleteEvent);

module.exports = router;
