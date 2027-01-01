<template>
  <div class="quiz-page">
    <v-container class="quiz-container">
      <header class="page-header">
        <p class="page-eyebrow">Practice</p>
        <h1 ref="pageTitle" class="page-title" tabindex="-1">Quizzes</h1>
        <p class="page-subtitle">Test your knowledge with custom quizzes.</p>
      </header>

      <v-tabs v-model="activeTab" class="quiz-tabs" color="primary">
        <v-tab value="browse">Browse Quizzes</v-tab>
        <v-tab value="create">Create Quiz</v-tab>
        <v-tab value="take">Take Quiz</v-tab>
      </v-tabs>

      <v-window v-model="activeTab">
        <v-window-item value="browse">
          <section class="toolbar" aria-label="Search and filter quizzes">
            <v-row align="center" class="toolbar-row">
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="searchQuery"
                  label="Search quizzes..."
                  prepend-inner-icon="mdi-magnify"
                  variant="outlined"
                  density="comfortable"
                  clearable
                  hide-details
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-select
                  v-model="selectedCategory"
                  :items="categories"
                  label="Filter by Category"
                  variant="outlined"
                  density="comfortable"
                  hide-details
                />
              </v-col>
            </v-row>
          </section>

          <div v-if="loading" class="state-panel" role="status">
            <v-progress-circular indeterminate color="primary" size="56" aria-label="Loading quizzes" />
            <p class="state-text">Loading your quizzes…</p>
          </div>

          <div v-else-if="loadError" class="state-panel" role="alert">
            <span class="state-icon">
              <v-icon size="36">mdi-alert-circle-outline</v-icon>
            </span>
            <p class="state-title">Could not load quizzes</p>
            <p class="state-text">{{ loadError }}</p>
            <v-btn color="primary" variant="elevated" @click="fetchQuizzes">
              Retry
            </v-btn>
          </div>

          <template v-else>
            <p class="results-count" aria-live="polite">
              {{ filteredQuizzes.length }}
              {{ filteredQuizzes.length === 1 ? "quiz" : "quizzes" }}
              <template v-if="selectedCategory !== 'All'">
                in {{ selectedCategory }}
              </template>
            </p>

            <v-row v-if="filteredQuizzes.length > 0">
              <v-col
                v-for="quiz in filteredQuizzes"
                :key="quiz._id"
                cols="12"
                sm="6"
                lg="4"
              >
                <v-card class="quiz-card" elevation="0">
                  <v-card-title class="quiz-title">
                    <span class="quiz-icon">
                      <v-icon color="primary">mdi-file-question</v-icon>
                    </span>
                    <span class="quiz-title-text">{{ quiz.title }}</span>
                  </v-card-title>
                  <v-card-subtitle class="quiz-meta">
                    <v-chip size="small" variant="tonal" color="primary">
                      {{ quiz.category }}
                    </v-chip>
                  </v-card-subtitle>
                  <v-card-text class="quiz-body">
                    <p class="quiz-description">{{ quiz.description }}</p>
                    <dl class="quiz-stats">
                      <div class="quiz-stat">
                        <dt>Questions</dt>
                        <dd>{{ (quiz.questions || []).length }}</dd>
                      </div>
                      <div v-if="(quiz.attempts || []).length > 0" class="quiz-stat">
                        <dt>Attempts</dt>
                        <dd>{{ (quiz.attempts || []).length }}</dd>
                      </div>
                    </dl>
                  </v-card-text>
                  <v-card-actions class="quiz-actions">
                    <v-btn
                      color="primary"
                      variant="elevated"
                      size="small"
                      :aria-label="`Take quiz ${quiz.title}`"
                      @click="startQuiz(quiz)"
                    >
                      Take Quiz
                    </v-btn>
                    <v-spacer />
                    <v-btn
                      color="error"
                      variant="text"
                      size="small"
                      :aria-label="`Delete quiz ${quiz.title}`"
                      @click="confirmDeleteQuiz(quiz)"
                    >
                      Delete
                    </v-btn>
                  </v-card-actions>
                </v-card>
              </v-col>
            </v-row>

            <div v-else class="state-panel">
              <span class="state-icon">
                <v-icon size="36">mdi-clipboard-text-outline</v-icon>
              </span>
              <p class="state-title">No quizzes found</p>
              <p class="state-text">
                <template v-if="searchQuery || selectedCategory !== 'All'">
                  Nothing matches your current search or filter. Try a
                  different search term or category.
                </template>
                <template v-else>
                  Create your first quiz to get started!
                </template>
              </p>
            </div>
          </template>
        </v-window-item>

        <v-window-item value="create">
          <v-card class="panel-card" elevation="0">
            <v-card-title class="panel-title">Create New Quiz</v-card-title>
            <v-card-text class="panel-body">
              <v-form ref="quizForm" @submit.prevent="createQuiz">
                <v-text-field
                  v-model="newQuiz.title"
                  label="Quiz Title *"
                  variant="outlined"
                  :rules="[rules.required]"
                />
                <v-textarea
                  v-model="newQuiz.description"
                  label="Description"
                  variant="outlined"
                  rows="3"
                />
                <v-select
                  v-model="newQuiz.category"
                  :items="categories.filter((c) => c !== 'All')"
                  label="Category *"
                  variant="outlined"
                  :rules="[rules.required]"
                />

                <v-divider class="panel-divider" />

                <h2 class="section-heading">Questions</h2>

                <v-card
                  v-for="(question, index) in newQuiz.questions"
                  :key="index"
                  ref="questionEditors"
                  class="question-editor"
                  elevation="0"
                >
                  <div class="question-editor-header">
                    <h3 class="question-editor-title">
                      Question {{ index + 1 }}
                    </h3>
                    <v-btn
                      icon
                      size="small"
                      color="error"
                      variant="text"
                      :aria-label="`Remove question ${index + 1}`"
                      :disabled="creating"
                      @click="removeQuestion(index)"
                    >
                      <v-icon>mdi-delete</v-icon>
                    </v-btn>
                  </div>

                  <v-textarea
                    v-model="question.question"
                    label="Question *"
                    variant="outlined"
                    rows="2"
                    :rules="[rules.required]"
                  />

                  <v-text-field
                    v-for="(option, optIndex) in question.options"
                    :key="optIndex"
                    v-model="question.options[optIndex]"
                    :label="`Option ${optIndex + 1} *`"
                    variant="outlined"
                    :rules="[rules.required]"
                  />

                  <v-select
                    v-model="question.correctAnswer"
                    :items="[
                      { value: 0, title: 'Option 1' },
                      { value: 1, title: 'Option 2' },
                      { value: 2, title: 'Option 3' },
                      { value: 3, title: 'Option 4' },
                    ]"
                    item-value="value"
                    item-title="title"
                    label="Correct Answer *"
                    variant="outlined"
                    :rules="[rules.required]"
                  />

                  <v-textarea
                    v-model="question.explanation"
                    label="Explanation (optional)"
                    variant="outlined"
                    rows="2"
                  />
                </v-card>

                <v-btn
                  ref="addQuestionButton"
                  color="primary"
                  variant="outlined"
                  block
                  class="add-question-button"
                  type="button"
                  :disabled="creating"
                  @click="addQuestion"
                  prepend-icon="mdi-plus"
                >
                  Add Question
                </v-btn>

                <v-card-actions class="panel-actions">
                  <v-spacer />
                  <v-btn
                    class="neutral-action"
                    variant="text"
                    type="button"
                    :disabled="creating"
                    @click="resetQuizForm"
                  >
                    Reset
                  </v-btn>
                  <v-btn
                    color="primary"
                    variant="elevated"
                    type="submit"
                    :loading="creating"
                    :disabled="creating"
                  >
                    Create Quiz
                  </v-btn>
                </v-card-actions>
              </v-form>
            </v-card-text>
          </v-card>
        </v-window-item>

        <v-window-item value="take">
          <div v-if="!currentQuiz" class="state-panel">
            <span class="state-icon">
              <v-icon size="36">mdi-clipboard-check-outline</v-icon>
            </span>
            <p class="state-title">No quiz selected</p>
            <p class="state-text">
              Go to the "Browse Quizzes" tab to select a quiz.
            </p>
          </div>

          <v-card v-else-if="!quizStarted" class="panel-card" elevation="0">
            <v-card-title ref="takeHeading" class="panel-title take-title" tabindex="-1">
              {{ currentQuiz.title }}
            </v-card-title>
            <v-card-text class="panel-body">
              <p class="take-description">{{ currentQuiz.description }}</p>
              <v-divider class="panel-divider" />
              <p class="take-meta">
                <v-icon color="primary">mdi-help-circle</v-icon>
                {{ currentQuiz.questions.length }} Questions
              </p>
              <p class="take-note">
                Answer all questions and submit to see your score.
              </p>
              <v-btn
                color="primary"
                variant="elevated"
                size="large"
                @click="startQuizSession"
              >
                Start Quiz
              </v-btn>
            </v-card-text>
          </v-card>

          <v-card v-else-if="!quizCompleted" class="panel-card" elevation="0">
            <v-card-text class="panel-body">
              <div class="question-header">
                <h2 ref="questionHeading" class="question-count" tabindex="-1">
                  Question {{ currentQuestionIndex + 1 }} of
                  {{ currentQuiz.questions.length }}
                </h2>
                <v-chip color="primary" variant="tonal">
                  {{
                    Math.floor(
                      (currentQuestionIndex / currentQuiz.questions.length) *
                        100,
                    )
                  }}% Complete
                </v-chip>
              </div>

              <v-progress-linear
                :model-value="
                  (currentQuestionIndex / currentQuiz.questions.length) * 100
                "
                color="primary"
                height="8"
                rounded
                :aria-label="`Quiz progress: question ${currentQuestionIndex + 1} of ${currentQuiz.questions.length}, ${Math.floor((currentQuestionIndex / currentQuiz.questions.length) * 100)}% complete`"
                class="question-progress"
              />

              <h3 class="question-text">{{ currentQuestion.question }}</h3>

              <v-radio-group
                v-model="userAnswers[currentQuestionIndex]"
                class="answer-group"
                :aria-label="`Answer options for question ${currentQuestionIndex + 1}: ${currentQuestion.question}`"
              >
                <v-radio
                  v-for="(option, index) in currentQuestion.options"
                  :key="index"
                  :label="option"
                  :aria-label="`Question ${currentQuestionIndex + 1}: ${currentQuestion.question} — option ${index + 1}: ${option}`"
                  :value="index"
                  color="primary"
                  class="answer-option"
                  :class="{
                    'answer-option--selected':
                      userAnswers[currentQuestionIndex] === index,
                  }"
                />
              </v-radio-group>

              <v-card-actions class="panel-actions">
                <v-btn
                  v-if="currentQuestionIndex > 0"
                  class="neutral-action"
                  variant="text"
                  :disabled="submitting"
                  @click="previousQuestion"
                >
                  Previous
                </v-btn>
                <v-spacer />
                <v-btn
                  v-if="currentQuestionIndex < currentQuiz.questions.length - 1"
                  color="primary"
                  variant="elevated"
                  @click="nextQuestion"
                >
                  Next
                </v-btn>
                <v-btn
                  v-else
                  color="success"
                  variant="elevated"
                  :loading="submitting"
                  :disabled="submitting"
                  @click="submitQuiz"
                >
                  Submit Quiz
                </v-btn>
              </v-card-actions>
            </v-card-text>
          </v-card>

          <v-card v-else class="panel-card" elevation="0">
            <v-card-text class="panel-body">
              <div class="results-summary">
                <span
                  class="results-icon"
                  :class="
                    scorePercentage >= 70
                      ? 'results-icon--success'
                      : 'results-icon--warning'
                  "
                >
                  <v-icon size="40">
                    {{
                      scorePercentage >= 70
                        ? "mdi-trophy"
                        : "mdi-emoticon-sad"
                    }}
                  </v-icon>
                </span>
                <h2 ref="resultsHeading" class="results-title" tabindex="-1">Quiz Completed!</h2>
                <p
                  class="results-score"
                  :class="
                    scorePercentage >= 70
                      ? 'results-score--success'
                      : 'results-score--warning'
                  "
                >
                  {{ quizScore }} / {{ currentQuiz.questions.length }}
                </p>
                <p class="results-percent">{{ scorePercentage }}%</p>
                <p class="results-message">
                  {{
                    scorePercentage >= 90
                      ? "Excellent work!"
                      : scorePercentage >= 70
                        ? "Good job!"
                        : "Keep practicing!"
                  }}
                </p>
              </div>

              <v-divider class="panel-divider" />

              <h3 class="section-heading">Review Answers</h3>
              <v-card
                v-for="(question, index) in currentQuiz.questions"
                :key="index"
                class="review-card"
                :class="
                  userAnswers[index] === question.correctAnswer
                    ? 'review-card--correct'
                    : 'review-card--incorrect'
                "
                elevation="0"
              >
                <h4 class="review-question">
                  <v-icon
                    size="small"
                    :color="
                      userAnswers[index] === question.correctAnswer
                        ? 'success'
                        : 'error'
                    "
                  >
                    {{
                      userAnswers[index] === question.correctAnswer
                        ? "mdi-check-circle"
                        : "mdi-close-circle"
                    }}
                  </v-icon>
                  Question {{ index + 1 }}: {{ question.question }}
                </h4>
                <p class="review-line">
                  <strong>Your answer:</strong>
                  {{
                    userAnswers[index] !== null &&
                    userAnswers[index] !== undefined
                      ? question.options[userAnswers[index]]
                      : "Not answered"
                  }}
                </p>
                <p class="review-line">
                  <strong>Correct answer:</strong>
                  {{ question.options[question.correctAnswer] }}
                </p>
                <p v-if="question.explanation" class="review-explanation">
                  <strong>Explanation:</strong> {{ question.explanation }}
                </p>
              </v-card>

              <div class="results-actions">
                <v-btn color="primary" variant="elevated" :disabled="submitting" @click="retakeQuiz">
                  Retake Quiz
                </v-btn>
                <v-btn class="neutral-action" variant="text" :disabled="submitting" @click="exitQuiz">
                  Back to Browse
                </v-btn>
              </div>
            </v-card-text>
          </v-card>
        </v-window-item>
      </v-window>
    </v-container>

    <v-dialog v-model="deleteDialog" max-width="400px" aria-label="Confirm delete quiz">
      <v-card class="dialog-card">
        <v-card-title class="dialog-title">Confirm Delete</v-card-title>
        <v-card-text class="dialog-body">
          Are you sure you want to delete
          <template v-if="selectedQuizToDelete">
            "{{ selectedQuizToDelete.title }}"
          </template>
          <template v-else>this quiz</template>?
        </v-card-text>
        <v-card-actions class="dialog-actions">
          <v-spacer />
          <v-btn
            class="neutral-action"
            variant="text"
            :disabled="deleting"
            @click="deleteDialog = false"
          >
            Cancel
          </v-btn>
          <v-btn
            color="error"
            variant="elevated"
            :loading="deleting"
            :disabled="deleting"
            @click="deleteQuiz"
          >
            Delete
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog
      v-model="submitConfirmDialog"
      max-width="440px"
      aria-label="Confirm submit with unanswered questions"
    >
      <v-card class="dialog-card">
        <v-card-title class="dialog-title">Unanswered questions</v-card-title>
        <v-card-text class="dialog-body">
          You have {{ unansweredCount }} unanswered
          {{ unansweredCount === 1 ? "question" : "questions" }}. Unanswered
          questions count as incorrect. Submit anyway?
        </v-card-text>
        <v-card-actions class="dialog-actions">
          <v-spacer />
          <v-btn
            class="neutral-action"
            variant="text"
            :disabled="submitting"
            @click="submitConfirmDialog = false"
          >
            Keep answering
          </v-btn>
          <v-btn
            color="success"
            variant="elevated"
            :loading="submitting"
            :disabled="submitting"
            @click="doSubmitQuiz"
          >
            Submit anyway
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar
      v-model="snackbar"
      :color="snackbarColor"
      :timeout="snackbarColor === 'error' ? 6000 : 3000"
    >
      {{ snackbarText }}
      <template #actions>
        <v-btn variant="text" aria-label="Close notification" @click="snackbar = false">
          Close
        </v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<script>
import api from "../api";
import { mapState } from "vuex";

export default {
  name: "QuizPage",
  data() {
    return {
      activeTab: "browse",
      quizzes: [],
      loading: false,
      loadError: "",
      creating: false,
      deleting: false,
      submitting: false,
      submitConfirmDialog: false,
      unansweredCount: 0,
      searchQuery: "",
      selectedCategory: "All",
      categories: [
        "All",
        "Mathematics",
        "Science",
        "Programming",
        "Languages",
        "History",
        "General",
      ],
      newQuiz: {
        title: "",
        description: "",
        category: "General",
        questions: [],
      },
      currentQuiz: null,
      quizStarted: false,
      quizCompleted: false,
      currentQuestionIndex: 0,
      userAnswers: [],
      quizScore: 0,
      deleteDialog: false,
      selectedQuizToDelete: null,
      rules: {
        required: (value) =>
          (typeof value === "string"
            ? !!value.trim()
            : value !== null && value !== undefined && value !== "") ||
          "Required.",
      },
      snackbar: false,
      snackbarText: "",
      snackbarColor: "success",
    };
  },
  computed: {
    ...mapState(["token"]),
    filteredQuizzes() {
      let filtered = this.quizzes;

      if (this.selectedCategory !== "All") {
        filtered = filtered.filter((q) => q.category === this.selectedCategory);
      }

      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        filtered = filtered.filter(
          (q) =>
            (q.title || "").toLowerCase().includes(query) ||
            (q.description || "").toLowerCase().includes(query),
        );
      }

      return filtered;
    },
    currentQuestion() {
      return this.currentQuiz?.questions[this.currentQuestionIndex];
    },
    scorePercentage() {
      const total = this.currentQuiz?.questions?.length || 0;
      if (!total) return 0;
      return Math.round((this.quizScore / total) * 100);
    },
  },
  created() {
    this.fetchQuizzes();
  },
  methods: {
    async fetchQuizzes() {
      this.loading = true;
      this.loadError = "";
      try {
        const response = await api.get("/quizzes", {
          headers: { Authorization: `Bearer ${this.token}` },
        });
        const data = response.data;
        if (data && data.success !== false) {
          this.quizzes = Array.isArray(data.quizzes)
            ? data.quizzes
            : Array.isArray(data)
              ? data
              : [];
        } else {
          this.loadError =
            data?.message ||
            "Something went wrong while loading your quizzes. Please try again.";
        }
      } catch (error) {
        this.loadError =
          "Something went wrong while loading your quizzes. Please try again.";
        this.showSnackbar("Error fetching quizzes", "error");
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    focusRef(name) {
      this.$nextTick(() => {
        const ref = this.$refs[name];
        const el = ref?.$el || ref;
        if (el && typeof el.focus === "function") {
          el.focus();
        }
      });
    },
    addQuestion() {
      this.newQuiz.questions.push({
        question: "",
        options: ["", "", "", ""],
        correctAnswer: null,
        explanation: "",
      });
      // Move focus into the new question instead of leaving it on the
      // (now far-away) Add button.
      this.$nextTick(() => {
        const editors = this.$refs.questionEditors || [];
        const last = editors[editors.length - 1];
        const el = last?.$el || last;
        el?.querySelector("textarea")?.focus();
      });
    },
    removeQuestion(index) {
      this.newQuiz.questions.splice(index, 1);
      // The clicked remove button is gone; land on the question that
      // took its place (or the Add button when none remain).
      this.$nextTick(() => {
        const editors = this.$refs.questionEditors || [];
        if (editors.length) {
          const target = editors[Math.min(index, editors.length - 1)];
          const el = target?.$el || target;
          el?.querySelector("textarea")?.focus();
        } else {
          this.focusRef("addQuestionButton");
        }
      });
    },
    async createQuiz() {
      if (this.creating) return;
      if (this.newQuiz.questions.length === 0) {
        this.showSnackbar("Please add at least one question", "error");
        return;
      }
      const { valid } = await this.$refs.quizForm.validate();
      if (!valid) return;

      const payload = {
        title: (this.newQuiz.title || "").trim(),
        description: (this.newQuiz.description || "").trim(),
        category: this.newQuiz.category,
        questions: this.newQuiz.questions.map((question) => ({
          question: (question.question || "").trim(),
          options: (question.options || []).map((option) =>
            String(option).trim(),
          ),
          correctAnswer: question.correctAnswer,
          explanation: (question.explanation || "").trim(),
        })),
      };
      this.creating = true;
      try {
        const response = await api.post("/quizzes", payload, {
          headers: { Authorization: `Bearer ${this.token}` },
        });
        if (response.data && response.data.success === false) {
          throw new Error(response.data.message || "Create failed");
        }
        this.showSnackbar("Quiz created successfully", "success");
        this.resetQuizForm();
        this.fetchQuizzes();
        this.activeTab = "browse";
      } catch (error) {
        this.showSnackbar("Error creating quiz", "error");
        console.error(error);
      } finally {
        this.creating = false;
      }
    },
    resetQuizForm() {
      this.newQuiz = {
        title: "",
        description: "",
        category: "General",
        questions: [],
      };
    },
    startQuiz(quiz) {
      this.currentQuiz = quiz;
      this.quizStarted = false;
      this.quizCompleted = false;
      this.activeTab = "take";
      this.focusRef("takeHeading");
    },
    startQuizSession() {
      if (!this.currentQuiz?.questions?.length) return;
      this.quizStarted = true;
      this.currentQuestionIndex = 0;
      this.userAnswers = new Array(this.currentQuiz.questions.length).fill(
        null,
      );
      this.focusRef("questionHeading");
    },
    nextQuestion() {
      if (this.currentQuestionIndex < this.currentQuiz.questions.length - 1) {
        this.currentQuestionIndex++;
        this.focusRef("questionHeading");
      }
    },
    previousQuestion() {
      if (this.currentQuestionIndex > 0) {
        this.currentQuestionIndex--;
        this.focusRef("questionHeading");
      }
    },
    submitQuiz() {
      if (this.submitting || !this.currentQuiz?.questions?.length) return;
      this.unansweredCount = this.currentQuiz.questions.filter(
        (question, index) =>
          this.userAnswers[index] === null ||
          this.userAnswers[index] === undefined,
      ).length;
      if (this.unansweredCount > 0) {
        this.submitConfirmDialog = true;
        return;
      }
      this.doSubmitQuiz();
    },
    async doSubmitQuiz() {
      if (this.submitting || !this.currentQuiz?.questions?.length) return;
      this.submitConfirmDialog = false;
      this.submitting = true;
      this.quizScore = 0;

      try {
        // Correct answers are not sent with the quiz list; the server
        // scores the submitted answers and reveals correct answers only
        // in the attempt result (used by the review screen below).
        const response = await api.post(
          `/quizzes/${this.currentQuiz._id}/attempt`,
          {
            answers: this.userAnswers.map((a) =>
              a === undefined ? null : a,
            ),
          },
          { headers: { Authorization: `Bearer ${this.token}` } },
        );
        if (response.data && response.data.success === false) {
          throw new Error(response.data.message || "Attempt failed");
        }
        const result = response.data?.result;
        if (result && Array.isArray(result.correctAnswers)) {
          this.quizScore =
            typeof result.score === "number" ? result.score : 0;
          result.correctAnswers.forEach((correctAnswer, index) => {
            if (this.currentQuiz.questions[index]) {
              this.currentQuiz.questions[index].correctAnswer =
                correctAnswer;
            }
          });
        }
      } catch (error) {
        console.error("Error recording quiz attempt:", error);
        this.showSnackbar(
          "Score shown, but recording the attempt failed",
          "error",
        );
      } finally {
        this.quizCompleted = true;
        this.focusRef("resultsHeading");
        this.submitting = false;
      }
    },
    retakeQuiz() {
      this.quizCompleted = false;
      this.startQuizSession();
    },
    exitQuiz() {
      this.currentQuiz = null;
      this.quizStarted = false;
      this.quizCompleted = false;
      this.activeTab = "browse";
      this.focusRef("pageTitle");
    },
    confirmDeleteQuiz(quiz) {
      this.selectedQuizToDelete = quiz;
      this.deleteDialog = true;
    },
    async deleteQuiz() {
      if (this.deleting || !this.selectedQuizToDelete) return;
      this.deleting = true;
      try {
        const response = await api.delete(
          `/quizzes/${this.selectedQuizToDelete._id}`,
          { headers: { Authorization: `Bearer ${this.token}` } },
        );
        if (response.data && response.data.success === false) {
          throw new Error(response.data.message || "Delete failed");
        }
        this.showSnackbar("Quiz deleted successfully", "success");
        this.deleteDialog = false;
        this.fetchQuizzes();
      } catch (error) {
        this.showSnackbar("Error deleting quiz", "error");
        console.error(error);
      } finally {
        this.deleting = false;
      }
    },
    showSnackbar(text, color) {
      this.snackbarText = text;
      this.snackbarColor = color;
      this.snackbar = true;
    },
  },
};
</script>

<style scoped>
.quiz-page {
  min-height: 100vh;
  width: 100%;
  padding: var(--ss-space-10) var(--ss-space-4) var(--ss-space-16);
  background:
    radial-gradient(720px 360px at 12% -80px, rgba(52, 211, 153, 0.14), transparent 65%),
    radial-gradient(640px 320px at 92% 0, rgba(214, 178, 94, 0.08), transparent 60%),
    var(--ss-bg);
  color: var(--ss-text);
}

.quiz-container {
  max-width: var(--ss-container-max);
  padding: 0;
}

.page-header {
  margin-bottom: var(--ss-space-6);
}

.page-eyebrow {
  margin: 0 0 var(--ss-space-2);
  color: var(--ss-gold);
  font-size: var(--ss-font-size-xs);
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

/* Neutral text actions: --ss-text-muted on the dark surface passes
   WCAG AA, unlike Vuetify's grey. */
.neutral-action {
  color: var(--ss-text-muted) !important;
}

.neutral-action:hover {
  color: var(--ss-text) !important;
}

/* Headings that only receive programmatic focus draw no focus box. */
.page-title:focus,
.take-title:focus,
.question-count:focus,
.results-title:focus {
  outline: none;
}

.page-title {
  margin: 0 0 var(--ss-space-2);
  color: var(--ss-text);
  font-size: var(--ss-font-size-3xl);
  font-weight: 800;
  line-height: 1.15;
}

.page-subtitle {
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-base);
}

.quiz-tabs {
  margin-bottom: var(--ss-space-6);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-surface);
}

.toolbar {
  margin-bottom: var(--ss-space-6);
  padding: var(--ss-space-4);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-surface);
  box-shadow: var(--ss-shadow-sm);
}

.toolbar-row {
  row-gap: var(--ss-space-3);
}

.results-count {
  margin: 0 0 var(--ss-space-4);
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-sm);
}

.quiz-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg) !important;
  background: var(--ss-surface);
  box-shadow: var(--ss-shadow-sm);
  transition:
    transform var(--ss-transition-base),
    border-color var(--ss-transition-base),
    box-shadow var(--ss-transition-base);
}

.quiz-card:hover {
  transform: translateY(-4px);
  border-color: var(--ss-border-strong);
  box-shadow: var(--ss-shadow-md);
}

.quiz-title {
  display: flex;
  align-items: center;
  gap: var(--ss-space-3);
  padding: var(--ss-space-5) var(--ss-space-5) var(--ss-space-2);
  color: var(--ss-text);
  font-size: var(--ss-font-size-lg);
  font-weight: 700;
  line-height: 1.35;
  white-space: normal;
}

.quiz-icon {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: var(--ss-surface-variant);
}

.quiz-title-text {
  overflow-wrap: anywhere;
}

.quiz-meta {
  padding: 0 var(--ss-space-5);
  opacity: 1;
}

.quiz-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: var(--ss-space-3) var(--ss-space-5) var(--ss-space-2);
}

.quiz-description {
  display: -webkit-box;
  min-height: 3.2em;
  margin: 0;
  overflow: hidden;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: 1.6;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.quiz-stats {
  display: flex;
  gap: var(--ss-space-6);
  margin: auto 0 0;
  padding-top: var(--ss-space-4);
}

.quiz-stat dt {
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.quiz-stat dd {
  margin: var(--ss-space-1) 0 0;
  color: var(--ss-text);
  font-size: var(--ss-font-size-lg);
  font-weight: 700;
}

.quiz-actions {
  padding: var(--ss-space-3) var(--ss-space-4) var(--ss-space-4);
  border-top: 1px solid var(--ss-border);
}

.panel-card {
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg) !important;
  background: var(--ss-surface);
  box-shadow: var(--ss-shadow-sm);
}

.panel-title {
  padding: var(--ss-space-6) var(--ss-space-6) 0;
  color: var(--ss-text);
  font-size: var(--ss-font-size-xl);
  font-weight: 700;
  white-space: normal;
}

.panel-body {
  padding: var(--ss-space-5) var(--ss-space-6) var(--ss-space-6);
  color: var(--ss-text-muted);
}

.panel-divider {
  margin: var(--ss-space-5) 0;
  border-color: var(--ss-border);
  opacity: 1;
}

.panel-actions {
  padding: var(--ss-space-4) 0 0;
}

.section-heading {
  margin: 0 0 var(--ss-space-4);
  color: var(--ss-text);
  font-size: var(--ss-font-size-lg);
  font-weight: 700;
}

.question-editor {
  margin-bottom: var(--ss-space-4);
  padding: var(--ss-space-4);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md) !important;
  background: var(--ss-bg-elevated);
}

.question-editor-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--ss-space-3);
}

.question-editor-title {
  margin: 0;
  color: var(--ss-mint);
  font-size: var(--ss-font-size-base);
  font-weight: 700;
}

.add-question-button {
  min-height: 48px;
  font-weight: 700;
}

.take-title {
  font-size: var(--ss-font-size-2xl);
  overflow-wrap: anywhere;
}

.take-description {
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-lg);
  line-height: 1.6;
}

.take-meta {
  display: flex;
  align-items: center;
  gap: var(--ss-space-2);
  margin: 0 0 var(--ss-space-2);
  color: var(--ss-text);
  font-size: var(--ss-font-size-lg);
  font-weight: 600;
}

.take-note {
  margin: 0 0 var(--ss-space-5);
  color: var(--ss-text-muted);
}

.question-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--ss-space-3);
  margin-bottom: var(--ss-space-4);
}

.question-count {
  margin: 0;
  color: var(--ss-text);
  font-size: var(--ss-font-size-lg);
  font-weight: 700;
}

.question-progress {
  margin-bottom: var(--ss-space-6);
}

.question-text {
  margin: 0 0 var(--ss-space-5);
  color: var(--ss-text);
  font-size: var(--ss-font-size-xl);
  font-weight: 700;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.answer-group {
  display: flex;
  flex-direction: column;
  gap: var(--ss-space-3);
}

.answer-option {
  padding: var(--ss-space-3) var(--ss-space-4);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: var(--ss-bg-elevated);
  color: var(--ss-text);
  transition:
    border-color var(--ss-transition-fast),
    background var(--ss-transition-fast);
}

.answer-option:hover {
  border-color: var(--ss-border-strong);
  background: var(--ss-surface-hover);
}

.answer-option--selected {
  border-color: var(--ss-primary);
  background: var(--ss-surface-variant);
}

.results-summary {
  text-align: center;
}

.results-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 88px;
  height: 88px;
  border: 1px solid var(--ss-border);
  border-radius: 50%;
  background: var(--ss-surface-variant);
}

.results-icon--success {
  color: var(--ss-gold);
}

.results-icon--warning {
  color: var(--ss-warning);
}

.results-title {
  margin: var(--ss-space-4) 0 0;
  color: var(--ss-text);
  font-size: var(--ss-font-size-2xl);
  font-weight: 800;
}

.results-score {
  margin: var(--ss-space-3) 0 0;
  font-size: var(--ss-font-size-4xl);
  font-weight: 800;
  line-height: 1.1;
}

.results-score--success {
  color: var(--ss-success);
}

.results-score--warning {
  color: var(--ss-warning);
}

.results-percent {
  margin: var(--ss-space-1) 0 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-lg);
  font-weight: 600;
}

.results-message {
  margin: var(--ss-space-2) 0 0;
  color: var(--ss-text-muted);
}

.review-card {
  margin-bottom: var(--ss-space-4);
  padding: var(--ss-space-4);
  border: 1px solid var(--ss-border);
  border-left-width: 4px;
  border-radius: var(--ss-radius-md) !important;
  background: var(--ss-bg-elevated);
}

.review-card--correct {
  border-left-color: var(--ss-success);
}

.review-card--incorrect {
  border-left-color: var(--ss-error);
}

.review-question {
  display: flex;
  align-items: flex-start;
  gap: var(--ss-space-2);
  margin: 0 0 var(--ss-space-3);
  color: var(--ss-text);
  font-size: var(--ss-font-size-base);
  font-weight: 700;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.review-line {
  margin: 0 0 var(--ss-space-2);
  color: var(--ss-text-muted);
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.review-explanation {
  margin: 0;
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-sm);
  line-height: 1.6;
}

.results-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ss-space-3);
  margin-top: var(--ss-space-5);
}

.state-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ss-space-3);
  padding: var(--ss-space-12) var(--ss-space-6);
  border: 1px dashed var(--ss-border-strong);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-surface);
  text-align: center;
}

.state-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 72px;
  height: 72px;
  border: 1px solid var(--ss-border);
  border-radius: 50%;
  background: var(--ss-surface-variant);
  color: var(--ss-primary);
}

.state-title {
  margin: 0;
  color: var(--ss-text);
  font-size: var(--ss-font-size-lg);
  font-weight: 700;
}

.state-text {
  max-width: 440px;
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: 1.6;
}

.dialog-card {
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg) !important;
  background: var(--ss-bg-elevated);
  color: var(--ss-text);
}

.dialog-title {
  padding: var(--ss-space-6) var(--ss-space-6) var(--ss-space-2);
  color: var(--ss-text);
  font-size: var(--ss-font-size-xl);
  font-weight: 700;
}

.dialog-body {
  padding: var(--ss-space-2) var(--ss-space-6);
  color: var(--ss-text-muted);
}

.dialog-actions {
  padding: var(--ss-space-3) var(--ss-space-4) var(--ss-space-4);
}

@media (max-width: 599px) {
  .quiz-page {
    padding: var(--ss-space-6) var(--ss-space-3) var(--ss-space-12);
  }

  .page-title {
    font-size: var(--ss-font-size-2xl);
  }

  .toolbar {
    padding: var(--ss-space-3);
  }

  .panel-title {
    padding: var(--ss-space-5) var(--ss-space-4) 0;
  }

  .panel-body {
    padding: var(--ss-space-4);
  }

  .quiz-description {
    min-height: 0;
  }

  .question-text {
    font-size: var(--ss-font-size-lg);
  }

  .results-actions .v-btn {
    flex: 1 1 auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .quiz-card,
  .answer-option {
    transition: none;
  }

  .quiz-card:hover {
    transform: none;
  }
}
</style>
