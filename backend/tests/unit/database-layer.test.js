const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");

const backendDir = path.resolve(__dirname, "..", "..");
process.env.JWT_SECRET = "test-secret";
process.env.NODE_ENV = "test";
delete process.env.MONGO_URI;

const models = require(path.join(backendDir, "models", "models"));
const { User, Group, Quiz, StudySession, Goal, Event } = models;
const controllers = require(path.join(backendDir, "controllers", "controllers"));

function mockRes() {
  const res = { headers: {}, statusCode: 200, body: null };
  res.status = function (c) { this.statusCode = c; return this; };
  res.json = function (p) { this.body = p; return this; };
  res.set = function (k, v) { this.headers[String(k).toLowerCase()] = String(v); return this; };
  return res;
}

function mockQuery(result) {
  const q = {
    sort() { return this; },
    skip() { return this; },
    limit() { return this; },
    select() { return this; },
    then(r, j) { return Promise.resolve(result).then(r, j); },
    catch(j) { return Promise.resolve(result).catch(j); },
  };
  return q;
}

const USER_A = "507f1f77bcf86cd799439011";
const USER_B = "507f1f77bcf86cd799439012";

// --- Schema validation & indexes (no DB connection needed) -------------------

test("schemas enforce domain validation", async () => {
  const badQuiz = new Quiz({
    userId: USER_A,
    title: "Bad",
    questions: [{ question: "Q?", options: ["only one"], correctAnswer: 5 }],
  });
  await assert.rejects(badQuiz.validate(), /correctAnswer|at least two/);

  const badGoal = new Goal({ userId: USER_A, title: "G", targetDate: new Date(), progress: 150 });
  await assert.rejects(badGoal.validate(), /progress/);

  const badEvent = new Event({
    userId: USER_A,
    title: "E",
    startDate: new Date("2027-01-02"),
    endDate: new Date("2027-01-01"),
  });
  await assert.rejects(badEvent.validate(), /endDate/);

  const badSession = new StudySession({ userId: USER_A, subject: "Math", duration: 0 });
  await assert.rejects(badSession.validate(), /duration/);

  const dupGroup = new Group({ members: [USER_A, USER_A], course: "CS" });
  await assert.rejects(dupGroup.validate(), /duplicates/);
});

test("schemas declare the required indexes", () => {
  const hasIndex = (model, keys) =>
    model.schema.indexes().some((idx) => {
      const spec = idx[0];
      return keys.every((k) => spec[k] !== undefined);
    });
  assert.ok(hasIndex(StudySession, ["userId", "date"]));
  assert.ok(hasIndex(Goal, ["userId", "targetDate"]));
  assert.ok(hasIndex(Event, ["userId", "startDate"]));
  assert.ok(hasIndex(Quiz, ["userId", "createdAt"]));
  assert.ok(hasIndex(Group, ["members"]));
  const emailSpec = User.schema.path("email");
  assert.equal(User.schema.indexes().some(([s]) => s.email === 1), true);
  assert.ok(emailSpec);
});

// --- Quiz answer protection & server-side scoring ----------------------------

test("getQuizzes strips correctAnswer from every question", async () => {
  const origFind = Quiz.find;
  Quiz.find = () => mockQuery([
    { _id: "q1", title: "T", questions: [{ question: "Q?", options: ["a", "b"], correctAnswer: 1 }] },
  ]);
  try {
    const res = mockRes();
    await controllers.getQuizzes({ user: { id: USER_A }, query: {} }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.quizzes[0].questions[0].correctAnswer, undefined);
    assert.equal(res.body.quizzes[0].questions[0].question, "Q?");
  } finally { Quiz.find = origFind; }
});

test("getQuizById is owner-scoped and strips correctAnswer", async () => {
  const origFindOne = Quiz.findOne;
  Quiz.findOne = async () => ({
    toObject() {
      return { _id: "q1", questions: [{ question: "Q?", options: ["a", "b"], correctAnswer: 0 }] };
    },
  });
  try {
    const res = mockRes();
    await controllers.getQuizById({ user: { id: USER_A }, params: { id: "507f1f77bcf86cd799439099" } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.quiz.questions[0].correctAnswer, undefined);
  } finally { Quiz.findOne = origFindOne; }
});

test("createQuiz rejects out-of-range correctAnswer before saving", async () => {
  const res = mockRes();
  await controllers.createQuiz(
    {
      user: { id: USER_A },
      body: {
        title: "T",
        questions: [{ question: "Q?", options: ["a", "b"], correctAnswer: 7 }],
      },
    },
    res
  );
  assert.equal(res.statusCode, 400);
});

test("submitQuizAttempt scores answers on the server and records attemptedAt", async () => {
  const origFindOne = Quiz.findOne;
  const fakeQuiz = {
    questions: [
      { question: "Q1", options: ["a", "b"], correctAnswer: 1, explanation: "" },
      { question: "Q2", options: ["a", "b"], correctAnswer: 0, explanation: "" },
    ],
    attempts: [],
    save: async function () { return this; },
  };
  Quiz.findOne = async () => fakeQuiz;
  try {
    const res = mockRes();
    await controllers.submitQuizAttempt(
      { user: { id: USER_A }, params: { id: "507f1f77bcf86cd799439099" }, body: { answers: [1, 1], score: 99 } },
      res
    );
    assert.equal(res.statusCode, 200);
    // Client-supplied score (99) is ignored; server computed 1/2.
    assert.equal(res.body.score, 1);
    assert.equal(res.body.result.totalQuestions, 2);
    assert.deepEqual(res.body.result.correctAnswers, [1, 0]);
    assert.equal(fakeQuiz.attempts.length, 1);
    assert.equal(fakeQuiz.attempts[0].score, 1);
    assert.ok(fakeQuiz.attempts[0].attemptedAt instanceof Date);
  } finally { Quiz.findOne = origFindOne; }
});

test("submitQuizAttempt legacy path rejects totalQuestions mismatch with stored questions", async () => {
  const origFindOne = Quiz.findOne;
  Quiz.findOne = async () => ({
    questions: [{ question: "Q", options: ["a", "b"], correctAnswer: 0 }],
    attempts: [],
    save: async function () { return this; },
  });
  try {
    const res = mockRes();
    await controllers.submitQuizAttempt(
      { user: { id: USER_A }, params: { id: "507f1f77bcf86cd799439099" }, body: { score: 1, totalQuestions: 5 } },
      res
    );
    assert.equal(res.statusCode, 400);
  } finally { Quiz.findOne = origFindOne; }
});

// --- Pagination validation ---------------------------------------------------

test("list endpoints reject invalid pagination params with 400", async () => {
  const res = mockRes();
  await controllers.getGoals({ user: { id: USER_A }, query: { page: "0", limit: "10" } }, res);
  assert.equal(res.statusCode, 400);

  const res2 = mockRes();
  await controllers.getStudyMaterials({ user: { id: USER_A }, query: { limit: "101" } }, res2);
  assert.equal(res2.statusCode, 400);
});

test("getStudySessions reports totalDuration over the filtered history", async () => {
  const origFind = StudySession.find;
  StudySession.find = () => mockQuery([
    { subject: "Math", duration: 30 },
    { subject: "CS", duration: 45 },
  ]);
  try {
    const res = mockRes();
    await controllers.getStudySessions({ user: { id: USER_A }, query: {} }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.totalDuration, 75);
    assert.equal(res.body.sessions.length, 2);
  } finally { StudySession.find = origFind; }
});

test("updateStudySession rejects non-positive duration with 400", async () => {
  const res = mockRes();
  await controllers.updateStudySession(
    { user: { id: USER_A }, params: { id: "507f1f77bcf86cd799439099" }, body: { duration: -5 } },
    res
  );
  assert.equal(res.statusCode, 400);
});

// --- Event merged-range validation on update ---------------------------------

test("updateEvent rejects a range that is invalid after merging with stored dates", async () => {
  const origFindOne = Event.findOne;
  const origUpdate = Event.findOneAndUpdate;
  Event.findOne = () => ({ select: async () => ({ startDate: new Date("2027-01-05"), endDate: new Date("2027-01-06") }) });
  Event.findOneAndUpdate = async () => { throw new Error("should not be called"); };
  try {
    const res = mockRes();
    await controllers.updateEvent(
      { user: { id: USER_A }, params: { id: "507f1f77bcf86cd799439099" }, body: { startDate: "2027-01-10" } },
      res
    );
    assert.equal(res.statusCode, 400);
  } finally { Event.findOne = origFindOne; Event.findOneAndUpdate = origUpdate; }
});

// --- Group member management --------------------------------------------------

test("createGroup rejects member ids that do not reference existing users", async () => {
  const origCount = User.countDocuments;
  User.countDocuments = async () => 1; // only 1 of 2 members exists
  try {
    const res = mockRes();
    await controllers.createGroup(
      { user: { id: USER_A }, body: { course: "CS101", members: [USER_B] } },
      res
    );
    assert.equal(res.statusCode, 400);
    assert.match(res.body.message, /do not exist/);
  } finally { User.countDocuments = origCount; }
});

test("addGroupMember rejects duplicates with 409 and non-members with 403", async () => {
  const origFindById = Group.findById;
  Group.findById = async () => ({
    members: [USER_A, USER_B],
    studySessions: [],
    save: async function () { return this; },
  });
  try {
    const dup = mockRes();
    await controllers.addGroupMember(
      { user: { id: USER_A }, params: { groupId: "507f1f77bcf86cd799439099" }, body: { userId: USER_B } },
      dup
    );
    assert.equal(dup.statusCode, 409);

    const outsider = mockRes();
    await controllers.addGroupMember(
      { user: { id: "507f1f77bcf86cd799439077" }, params: { groupId: "507f1f77bcf86cd799439099" }, body: { userId: USER_B } },
      outsider
    );
    assert.equal(outsider.statusCode, 403);
  } finally { Group.findById = origFindById; }
});
