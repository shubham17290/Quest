<template>
  <div class="goals-page">
    <v-container class="goals-container">
      <header class="page-header">
        <div class="page-header-text">
          <p class="page-eyebrow">Achievements</p>
          <h1 class="page-title">Goals</h1>
          <p class="page-subtitle">Set and track your study goals.</p>
        </div>
        <v-btn
          color="primary"
          size="large"
          class="create-button"
          prepend-icon="mdi-plus"
          @click="openCreateDialog"
        >
          Create New Goal
        </v-btn>
      </header>

      <v-row class="stats-row">
        <v-col cols="12" sm="4">
          <v-card class="stat-card" elevation="0">
            <v-card-text class="stat-body">
              <span class="stat-icon stat-icon--gold">
                <v-icon>mdi-trophy</v-icon>
              </span>
              <div>
                <div class="stat-value">{{ completedGoals }}</div>
                <div class="stat-label">Completed Goals</div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" sm="4">
          <v-card class="stat-card" elevation="0">
            <v-card-text class="stat-body">
              <span class="stat-icon stat-icon--primary">
                <v-icon>mdi-target</v-icon>
              </span>
              <div>
                <div class="stat-value">{{ activeGoals }}</div>
                <div class="stat-label">Active Goals</div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" sm="4">
          <v-card class="stat-card" elevation="0">
            <v-card-text class="stat-body">
              <span class="stat-icon stat-icon--success">
                <v-icon>mdi-chart-line</v-icon>
              </span>
              <div>
                <div class="stat-value">{{ averageProgress }}%</div>
                <div class="stat-label">Average Progress</div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <v-tabs v-model="activeTab" class="goals-tabs" color="primary">
        <v-tab value="active">Active Goals</v-tab>
        <v-tab value="completed">Completed Goals</v-tab>
        <v-tab value="all">All Goals</v-tab>
      </v-tabs>

      <div v-if="loading" class="state-panel" role="status">
        <v-progress-circular indeterminate color="primary" size="56" />
        <p class="state-text">Loading your goals…</p>
      </div>

      <template v-else>
        <v-row v-if="filteredGoals.length > 0">
          <v-col
            v-for="goal in filteredGoals"
            :key="goal._id"
            cols="12"
            sm="6"
            lg="4"
          >
            <v-card
              class="goal-card"
              elevation="0"
              :class="{ 'completed-goal': goal.completed }"
            >
              <v-card-title class="goal-title">
                <span class="goal-icon">
                  <v-icon
                    :color="
                      goal.completed
                        ? 'success'
                        : getCategoryColor(goal.category)
                    "
                  >
                    {{ goal.completed ? "mdi-check-circle" : "mdi-target" }}
                  </v-icon>
                </span>
                <span class="goal-title-text">{{ goal.title }}</span>
              </v-card-title>
              <v-card-subtitle class="goal-meta">
                <v-chip
                  size="small"
                  variant="tonal"
                  :color="getCategoryColor(goal.category)"
                >
                  {{ goal.category }}
                </v-chip>
                <v-chip
                  size="small"
                  variant="tonal"
                  :color="getDeadlineColor(goal.targetDate)"
                  prepend-icon="mdi-calendar-outline"
                >
                  {{ formatDate(goal.targetDate) }}
                </v-chip>
                <v-chip
                  v-if="goal.completed"
                  size="small"
                  variant="tonal"
                  color="success"
                >
                  Completed
                </v-chip>
              </v-card-subtitle>
              <v-card-text class="goal-body">
                <p class="goal-description">{{ goal.description }}</p>
                <div class="progress-section">
                  <div class="progress-header">
                    <span class="progress-label">Progress</span>
                    <span class="progress-value">{{ goal.progress }}%</span>
                  </div>
                  <v-progress-linear
                    :model-value="goal.progress"
                    :color="goal.completed ? 'success' : 'primary'"
                    bg-color="surface-variant"
                    height="10"
                    rounded
                  />
                </div>
                <p class="goal-created">
                  Created {{ formatDate(goal.createdAt) }}
                </p>
              </v-card-text>
              <v-card-actions class="goal-actions">
                <v-btn
                  v-if="!goal.completed"
                  size="small"
                  color="primary"
                  variant="text"
                  @click="updateProgress(goal)"
                >
                  Update Progress
                </v-btn>
                <v-btn
                  v-if="!goal.completed && goal.progress === 100"
                  size="small"
                  color="success"
                  variant="text"
                  @click="markComplete(goal)"
                >
                  Mark Complete
                </v-btn>
                <v-spacer />
                <v-btn
                  size="small"
                  color="secondary"
                  variant="text"
                  @click="editGoal(goal)"
                >
                  Edit
                </v-btn>
                <v-btn
                  size="small"
                  color="error"
                  variant="text"
                  @click="confirmDelete(goal)"
                >
                  Delete
                </v-btn>
              </v-card-actions>
            </v-card>
          </v-col>
        </v-row>

        <div v-else class="state-panel">
          <span class="state-icon">
            <v-icon size="36">mdi-target-variant</v-icon>
          </span>
          <p class="state-title">No goals found</p>
          <p class="state-text">
            <template v-if="activeTab === 'completed'">
              You have not completed any goals yet. Finished goals will appear
              here.
            </template>
            <template v-else-if="activeTab === 'active' && goals.length > 0">
              No active goals right now — everything here is completed.
            </template>
            <template v-else>
              Create your first goal to get started!
            </template>
          </p>
        </div>
      </template>
    </v-container>

    <v-dialog v-model="createDialog" max-width="600px" persistent>
      <v-card class="dialog-card">
        <v-card-title class="dialog-title">
          {{ editMode ? "Edit" : "Create New" }} Goal
        </v-card-title>
        <v-card-text class="dialog-body">
          <v-form ref="goalForm">
            <v-text-field
              v-model="formData.title"
              label="Goal Title *"
              variant="outlined"
              :rules="[rules.required]"
            />
            <v-textarea
              v-model="formData.description"
              label="Description"
              variant="outlined"
              rows="3"
            />
            <v-select
              v-model="formData.category"
              :items="categories"
              label="Category *"
              variant="outlined"
              :rules="[rules.required]"
            />
            <v-text-field
              v-model="formData.targetDate"
              label="Target Date *"
              type="date"
              variant="outlined"
              :rules="[rules.required]"
            />
            <v-slider
              v-model="formData.progress"
              label="Current Progress (%)"
              :min="0"
              :max="100"
              step="5"
              show-ticks="always"
              thumb-label
              color="primary"
            />
          </v-form>
        </v-card-text>
        <v-card-actions class="dialog-actions">
          <v-spacer />
          <v-btn color="grey" variant="text" @click="closeDialog">
            Cancel
          </v-btn>
          <v-btn color="primary" variant="elevated" @click="saveGoal">
            {{ editMode ? "Update" : "Create" }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="progressDialog" max-width="400px">
      <v-card class="dialog-card">
        <v-card-title class="dialog-title">Update Progress</v-card-title>
        <v-card-text class="dialog-body">
          <v-slider
            v-model="updateProgressValue"
            label="Progress (%)"
            :min="0"
            :max="100"
            step="5"
            show-ticks="always"
            thumb-label
            color="primary"
          />
        </v-card-text>
        <v-card-actions class="dialog-actions">
          <v-spacer />
          <v-btn color="grey" variant="text" @click="progressDialog = false">
            Cancel
          </v-btn>
          <v-btn color="primary" variant="elevated" @click="saveProgress">
            Update
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="deleteDialog" max-width="400px">
      <v-card class="dialog-card">
        <v-card-title class="dialog-title">Confirm Delete</v-card-title>
        <v-card-text class="dialog-body">
          Are you sure you want to delete this goal? This action cannot be
          undone.
        </v-card-text>
        <v-card-actions class="dialog-actions">
          <v-spacer />
          <v-btn color="grey" variant="text" @click="deleteDialog = false">
            Cancel
          </v-btn>
          <v-btn color="error" variant="elevated" @click="deleteGoal">
            Delete
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar" :color="snackbarColor" timeout="3000">
      {{ snackbarText }}
    </v-snackbar>
  </div>
</template>

<script>
import api from "../api";
import { mapState } from "vuex";

export default {
  name: "GoalsPage",
  data() {
    return {
      goals: [],
      loading: false,
      activeTab: "active",
      categories: [
        "Academic",
        "Skill Development",
        "Career",
        "Personal",
        "Fitness",
        "General",
      ],
      createDialog: false,
      progressDialog: false,
      deleteDialog: false,
      editMode: false,
      selectedGoal: null,
      updateProgressValue: 0,
      formData: {
        title: "",
        description: "",
        category: "Academic",
        targetDate: "",
        progress: 0,
      },
      rules: {
        required: (value) => !!value || "Required.",
      },
      snackbar: false,
      snackbarText: "",
      snackbarColor: "success",
    };
  },
  computed: {
    ...mapState(["token"]),
    completedGoals() {
      return this.goals.filter((g) => g.completed).length;
    },
    activeGoals() {
      return this.goals.filter((g) => !g.completed).length;
    },
    averageProgress() {
      if (this.activeGoals === 0) return 0;
      const total = this.goals
        .filter((g) => !g.completed)
        .reduce((sum, g) => sum + g.progress, 0);
      return Math.round(total / this.activeGoals);
    },
    filteredGoals() {
      if (this.activeTab === "active") {
        return this.goals.filter((g) => !g.completed);
      } else if (this.activeTab === "completed") {
        return this.goals.filter((g) => g.completed);
      }
      return this.goals;
    },
  },
  created() {
    this.fetchGoals();
  },
  methods: {
    async fetchGoals() {
      this.loading = true;
      try {
        const response = await api.get("/goals", {
          headers: { Authorization: `Bearer ${this.token}` },
        });
        if (response.data.success) {
          this.goals = response.data.goals;
        }
      } catch (error) {
        this.showSnackbar("Error fetching goals", "error");
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    openCreateDialog() {
      this.editMode = false;
      this.formData = {
        title: "",
        description: "",
        category: "Academic",
        targetDate: "",
        progress: 0,
      };
      this.createDialog = true;
    },
    closeDialog() {
      this.createDialog = false;
      this.editMode = false;
    },
    async saveGoal() {
      const { valid } = await this.$refs.goalForm.validate();
      if (!valid) return;

      try {
        if (this.editMode) {
          await api.put(`/goals/${this.selectedGoal._id}`, this.formData, {
            headers: { Authorization: `Bearer ${this.token}` },
          });
          this.showSnackbar("Goal updated successfully", "success");
        } else {
          await api.post("/goals", this.formData, {
            headers: { Authorization: `Bearer ${this.token}` },
          });
          this.showSnackbar("Goal created successfully", "success");
        }
        this.closeDialog();
        this.fetchGoals();
      } catch (error) {
        this.showSnackbar("Error saving goal", "error");
        console.error(error);
      }
    },
    editGoal(goal) {
      this.editMode = true;
      this.selectedGoal = goal;
      this.formData = {
        ...goal,
        targetDate: new Date(goal.targetDate).toISOString().split("T")[0],
      };
      this.createDialog = true;
    },
    updateProgress(goal) {
      this.selectedGoal = goal;
      this.updateProgressValue = goal.progress;
      this.progressDialog = true;
    },
    async saveProgress() {
      try {
        await api.put(
          `/goals/${this.selectedGoal._id}`,
          { progress: this.updateProgressValue },
          { headers: { Authorization: `Bearer ${this.token}` } },
        );
        this.showSnackbar("Progress updated successfully", "success");
        this.progressDialog = false;
        this.fetchGoals();
      } catch (error) {
        this.showSnackbar("Error updating progress", "error");
        console.error(error);
      }
    },
    async markComplete(goal) {
      try {
        await api.put(
          `/goals/${goal._id}`,
          { completed: true, progress: 100 },
          { headers: { Authorization: `Bearer ${this.token}` } },
        );
        this.showSnackbar("Goal marked as complete! 🎉", "success");
        this.fetchGoals();
      } catch (error) {
        this.showSnackbar("Error completing goal", "error");
        console.error(error);
      }
    },
    confirmDelete(goal) {
      this.selectedGoal = goal;
      this.deleteDialog = true;
    },
    async deleteGoal() {
      try {
        await api.delete(`/goals/${this.selectedGoal._id}`, {
          headers: { Authorization: `Bearer ${this.token}` },
        });
        this.showSnackbar("Goal deleted successfully", "success");
        this.deleteDialog = false;
        this.fetchGoals();
      } catch (error) {
        this.showSnackbar("Error deleting goal", "error");
        console.error(error);
      }
    },
    getCategoryColor(category) {
      const colors = {
        Academic: "primary",
        "Skill Development": "success",
        Career: "warning",
        Personal: "info",
        Fitness: "error",
        General: "grey",
      };
      return colors[category] || "grey";
    },
    getDeadlineColor(targetDate) {
      const now = new Date();
      const target = new Date(targetDate);
      const daysUntil = Math.floor((target - now) / (1000 * 60 * 60 * 24));

      if (daysUntil < 0) return "error";
      if (daysUntil < 7) return "warning";
      return "success";
    },
    formatDate(date) {
      return new Date(date).toLocaleDateString();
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
.goals-page {
  min-height: 100vh;
  width: 100%;
  padding: var(--ss-space-10) var(--ss-space-4) var(--ss-space-16);
  background:
    radial-gradient(720px 360px at 12% -80px, rgba(52, 211, 153, 0.14), transparent 65%),
    radial-gradient(640px 320px at 92% 0, rgba(214, 178, 94, 0.08), transparent 60%),
    var(--ss-bg);
  color: var(--ss-text);
}

.goals-container {
  max-width: var(--ss-container-max);
  padding: 0;
}

.page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--ss-space-4);
  margin-bottom: var(--ss-space-8);
}

.page-eyebrow {
  margin: 0 0 var(--ss-space-2);
  color: var(--ss-gold);
  font-size: var(--ss-font-size-xs);
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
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

.create-button {
  min-height: 48px;
  font-weight: 700;
}

.stats-row {
  margin-bottom: var(--ss-space-2);
}

.stat-card {
  height: 100%;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg) !important;
  background: var(--ss-surface);
  box-shadow: var(--ss-shadow-sm);
  transition:
    transform var(--ss-transition-base),
    border-color var(--ss-transition-base);
}

.stat-card:hover {
  transform: translateY(-3px);
  border-color: var(--ss-border-strong);
}

.stat-body {
  display: flex;
  align-items: center;
  gap: var(--ss-space-4);
  padding: var(--ss-space-5);
}

.stat-icon {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: var(--ss-surface-variant);
}

.stat-icon--gold {
  color: var(--ss-gold);
}

.stat-icon--primary {
  color: var(--ss-primary);
}

.stat-icon--success {
  color: var(--ss-success);
}

.stat-value {
  color: var(--ss-text);
  font-size: var(--ss-font-size-2xl);
  font-weight: 800;
  line-height: 1.15;
}

.stat-label {
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.goals-tabs {
  margin-bottom: var(--ss-space-6);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-surface);
}

.goal-card {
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

.goal-card:hover {
  transform: translateY(-4px);
  border-color: var(--ss-border-strong);
  box-shadow: var(--ss-shadow-md);
}

.completed-goal {
  border-color: var(--ss-success);
}

.goal-title {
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

.goal-icon {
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

.goal-title-text {
  overflow-wrap: anywhere;
}

.goal-meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ss-space-2);
  padding: 0 var(--ss-space-5);
  opacity: 1;
}

.goal-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: var(--ss-space-3) var(--ss-space-5) var(--ss-space-2);
}

.goal-description {
  display: -webkit-box;
  min-height: 3.2em;
  margin: 0 0 var(--ss-space-4);
  overflow: hidden;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: 1.6;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.progress-section {
  margin-top: auto;
  padding: var(--ss-space-3) var(--ss-space-4);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: var(--ss-bg-elevated);
}

.progress-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: var(--ss-space-2);
}

.progress-label {
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.progress-value {
  color: var(--ss-mint);
  font-size: var(--ss-font-size-base);
  font-weight: 800;
}

.goal-created {
  margin: var(--ss-space-3) 0 0;
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-xs);
}

.goal-actions {
  flex-wrap: wrap;
  padding: var(--ss-space-2) var(--ss-space-3) var(--ss-space-3);
  border-top: 1px solid var(--ss-border);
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
  padding: var(--ss-space-4) var(--ss-space-6);
  color: var(--ss-text-muted);
}

.dialog-actions {
  padding: var(--ss-space-3) var(--ss-space-4) var(--ss-space-4);
}

@media (max-width: 599px) {
  .goals-page {
    padding: var(--ss-space-6) var(--ss-space-3) var(--ss-space-12);
  }

  .page-title {
    font-size: var(--ss-font-size-2xl);
  }

  .create-button {
    width: 100%;
  }

  .goal-description {
    min-height: 0;
  }

  .dialog-title,
  .dialog-body {
    padding-right: var(--ss-space-4);
    padding-left: var(--ss-space-4);
  }
}

@media (prefers-reduced-motion: reduce) {
  .stat-card,
  .goal-card {
    transition: none;
  }

  .stat-card:hover,
  .goal-card:hover {
    transform: none;
  }
}
</style>
