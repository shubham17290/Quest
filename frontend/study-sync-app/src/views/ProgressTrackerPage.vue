<template>
  <div class="progress-tracker-page">
    <v-container class="progress-container">
      <header class="page-header">
        <p class="page-eyebrow">Analytics</p>
        <h1 class="page-title">Progress Tracker</h1>
        <p class="page-subtitle">
          Track your study sessions and monitor your progress.
        </p>
      </header>

      <v-row class="stats-row">
        <v-col cols="6" lg="3">
          <v-card class="stat-card" elevation="0">
            <v-card-text class="stat-body">
              <span class="stat-icon stat-icon--primary">
                <v-icon>mdi-book-open-variant</v-icon>
              </span>
              <div>
                <div class="stat-value">{{ totalSessions }}</div>
                <div class="stat-label">Total Sessions</div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="6" lg="3">
          <v-card class="stat-card" elevation="0">
            <v-card-text class="stat-body">
              <span class="stat-icon stat-icon--success">
                <v-icon>mdi-clock-outline</v-icon>
              </span>
              <div>
                <div class="stat-value">{{ totalHours }}h</div>
                <div class="stat-label">Total Hours</div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="6" lg="3">
          <v-card class="stat-card" elevation="0">
            <v-card-text class="stat-body">
              <span class="stat-icon stat-icon--warning">
                <v-icon>mdi-star-outline</v-icon>
              </span>
              <div>
                <div class="stat-value">{{ averageProductivity }}/5</div>
                <div class="stat-label">Avg. Productivity</div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="6" lg="3">
          <v-card class="stat-card" elevation="0">
            <v-card-text class="stat-body">
              <span class="stat-icon stat-icon--gold">
                <v-icon>mdi-fire</v-icon>
              </span>
              <div>
                <div class="stat-value">{{ currentStreak }}</div>
                <div class="stat-label">Day Streak</div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <div v-if="loading" class="state-panel loading-panel" role="status">
        <v-progress-circular indeterminate color="primary" size="48" />
        <p class="state-text">Loading your study sessions…</p>
      </div>

      <v-row>
        <v-col cols="12" lg="8">
          <v-card class="panel-card" elevation="0">
            <v-card-title class="panel-title">
              Study Sessions Over Time
            </v-card-title>
            <v-card-text class="panel-body">
              <div v-if="recentSessions.length === 0" class="empty-state">
                <span class="state-icon">
                  <v-icon size="32">mdi-chart-bar</v-icon>
                </span>
                <p class="state-title">No sessions yet</p>
                <p class="state-text">
                  Log your first study session to see your activity here.
                </p>
              </div>
              <div v-else class="chart-container">
                <div
                  v-for="(session, index) in recentSessions"
                  :key="index"
                  class="session-bar-wrapper"
                >
                  <div class="session-info">
                    <span class="session-subject">{{ session.subject }}</span>
                    <span class="session-duration">
                      {{ session.duration }} min
                    </span>
                  </div>
                  <div
                    class="session-bar-container"
                    role="img"
                    :aria-label="`${session.subject}: ${session.duration} minutes on ${formatDate(session.date)}`"
                  >
                    <div
                      class="session-bar"
                      :style="{
                        width: `${(session.duration / maxDuration) * 100}%`,
                        backgroundColor: getProductivityColor(
                          session.productivity,
                        ),
                      }"
                    />
                  </div>
                  <span class="session-date">
                    {{ formatDate(session.date) }}
                  </span>
                </div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" lg="4">
          <v-card class="panel-card" elevation="0">
            <v-card-title class="panel-title">Log New Session</v-card-title>
            <v-card-text class="panel-body">
              <v-form ref="sessionForm">
                <v-text-field
                  v-model="newSession.subject"
                  label="Subject *"
                  variant="outlined"
                  density="comfortable"
                  :rules="[rules.required]"
                />
                <v-text-field
                  v-model.number="newSession.duration"
                  label="Duration (minutes) *"
                  type="number"
                  variant="outlined"
                  density="comfortable"
                  :rules="[rules.required]"
                />
                <v-textarea
                  v-model="newSession.notes"
                  label="Notes"
                  variant="outlined"
                  rows="3"
                  density="comfortable"
                />
                <v-slider
                  v-model="newSession.productivity"
                  label="Productivity"
                  :min="1"
                  :max="5"
                  step="1"
                  show-ticks="always"
                  thumb-label
                  color="primary"
                  class="productivity-slider"
                />
                <v-btn
                  color="primary"
                  block
                  size="large"
                  class="log-button"
                  @click="logSession"
                >
                  Log Session
                </v-btn>
              </v-form>
            </v-card-text>
          </v-card>

          <v-card class="panel-card subject-panel" elevation="0">
            <v-card-title class="panel-title">
              Subject Distribution
            </v-card-title>
            <v-card-text class="panel-body">
              <div v-if="subjectStats.length === 0" class="empty-state">
                <span class="state-icon">
                  <v-icon size="32">mdi-chart-donut</v-icon>
                </span>
                <p class="state-title">Nothing to show yet</p>
                <p class="state-text">
                  Your subject breakdown will appear after you log a session.
                </p>
              </div>
              <div v-else class="subject-list">
                <div
                  v-for="subject in subjectStats"
                  :key="subject.name"
                  class="subject-item"
                >
                  <div class="subject-header">
                    <span class="subject-name">{{ subject.name }}</span>
                    <span class="subject-hours">{{ subject.hours }}h</span>
                  </div>
                  <v-progress-linear
                    :model-value="(subject.hours / totalHours) * 100"
                    color="primary"
                    bg-color="surface-variant"
                    height="8"
                    rounded
                    class="subject-bar"
                  />
                </div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <v-row>
        <v-col cols="12">
          <v-card class="panel-card" elevation="0">
            <v-card-title class="panel-title table-title">
              <span>Recent Study Sessions</span>
              <v-btn
                color="primary"
                variant="outlined"
                size="small"
                prepend-icon="mdi-refresh"
                @click="fetchSessions"
              >
                Refresh
              </v-btn>
            </v-card-title>
            <v-card-text class="panel-body table-body">
              <v-data-table
                :headers="tableHeaders"
                :items="sessions"
                :items-per-page="10"
                :loading="loading"
                class="sessions-table"
                no-data-text="No study sessions logged yet."
              >
                <template v-slot:[`item.date`]="{ item }">
                  {{ formatDateTime(item.date) }}
                </template>
                <template v-slot:[`item.productivity`]="{ item }">
                  <v-rating
                    :model-value="item.productivity"
                    readonly
                    density="compact"
                    size="small"
                    color="warning"
                  />
                </template>
                <template v-slot:[`item.notes`]="{ item }">
                  <span class="notes-cell">
                    {{ item.notes || "-" }}
                  </span>
                </template>
              </v-data-table>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-container>

    <v-snackbar v-model="snackbar" :color="snackbarColor" timeout="3000">
      {{ snackbarText }}
    </v-snackbar>
  </div>
</template>

<script>
import api from "../api";
import { mapState } from "vuex";

export default {
  name: "ProgressTrackerPage",
  data() {
    return {
      sessions: [],
      loading: false,
      newSession: {
        subject: "",
        duration: null,
        notes: "",
        productivity: 3,
      },
      tableHeaders: [
        { title: "Subject", key: "subject", sortable: true },
        { title: "Duration (min)", key: "duration", sortable: true },
        { title: "Date", key: "date", sortable: true },
        { title: "Productivity", key: "productivity", sortable: true },
        { title: "Notes", key: "notes", sortable: false },
      ],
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
    totalSessions() {
      return this.sessions.length;
    },
    totalHours() {
      const totalMinutes = this.sessions.reduce(
        (sum, s) => sum + s.duration,
        0,
      );
      return Math.round((totalMinutes / 60) * 10) / 10;
    },
    averageProductivity() {
      if (this.sessions.length === 0) return 0;
      const avg =
        this.sessions.reduce((sum, s) => sum + s.productivity, 0) /
        this.sessions.length;
      return Math.round(avg * 10) / 10;
    },
    currentStreak() {
      if (this.sessions.length === 0) return 0;

      const sortedSessions = [...this.sessions].sort(
        (a, b) => new Date(b.date) - new Date(a.date),
      );

      let streak = 1;
      let currentDate = new Date(sortedSessions[0].date);
      currentDate.setHours(0, 0, 0, 0);

      for (let i = 1; i < sortedSessions.length; i++) {
        const sessionDate = new Date(sortedSessions[i].date);
        sessionDate.setHours(0, 0, 0, 0);

        const dayDiff = Math.floor(
          (currentDate - sessionDate) / (1000 * 60 * 60 * 24),
        );

        if (dayDiff === 1) {
          streak++;
          currentDate = sessionDate;
        } else if (dayDiff > 1) {
          break;
        }
      }

      return streak;
    },
    recentSessions() {
      return [...this.sessions]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 10);
    },
    maxDuration() {
      return Math.max(...this.recentSessions.map((s) => s.duration), 60);
    },
    subjectStats() {
      const stats = {};

      this.sessions.forEach((session) => {
        if (!stats[session.subject]) {
          stats[session.subject] = 0;
        }
        stats[session.subject] += session.duration;
      });

      return Object.entries(stats)
        .map(([name, minutes]) => ({
          name,
          hours: Math.round((minutes / 60) * 10) / 10,
        }))
        .sort((a, b) => b.hours - a.hours)
        .slice(0, 5);
    },
  },
  created() {
    this.fetchSessions();
  },
  methods: {
    async fetchSessions() {
      this.loading = true;
      try {
        const response = await api.get("/study-sessions", {
          headers: { Authorization: `Bearer ${this.token}` },
        });
        if (response.data.success) {
          this.sessions = response.data.sessions;
        }
      } catch (error) {
        this.showSnackbar("Error fetching sessions", "error");
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    async logSession() {
      const { valid } = await this.$refs.sessionForm.validate();
      if (!valid) return;

      try {
        await api.post("/study-sessions", this.newSession, {
          headers: { Authorization: `Bearer ${this.token}` },
        });
        this.showSnackbar("Session logged successfully", "success");
        this.newSession = {
          subject: "",
          duration: null,
          notes: "",
          productivity: 3,
        };
        this.fetchSessions();
      } catch (error) {
        this.showSnackbar("Error logging session", "error");
        console.error(error);
      }
    },
    formatDate(date) {
      return new Date(date).toLocaleDateString();
    },
    formatDateTime(date) {
      return new Date(date).toLocaleString();
    },
    getProductivityColor(productivity) {
      const colors = {
        1: "#ef5350",
        2: "#ff9800",
        3: "#ffc107",
        4: "#8bc34a",
        5: "#4caf50",
      };
      return colors[productivity] || "#9e9e9e";
    },
    getRandomColor() {
      const colors = [
        "primary",
        "success",
        "warning",
        "info",
        "error",
        "purple",
      ];
      return colors[Math.floor(Math.random() * colors.length)];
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
.progress-tracker-page {
  min-height: 100vh;
  width: 100%;
  padding: var(--ss-space-10) var(--ss-space-4) var(--ss-space-16);
  background:
    radial-gradient(720px 360px at 12% -80px, rgba(52, 211, 153, 0.14), transparent 65%),
    radial-gradient(640px 320px at 92% 0, rgba(214, 178, 94, 0.08), transparent 60%),
    var(--ss-bg);
  color: var(--ss-text);
}

.progress-container {
  max-width: var(--ss-container-max);
  padding: 0;
}

.page-header {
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

.stat-icon--primary {
  color: var(--ss-primary);
}

.stat-icon--success {
  color: var(--ss-success);
}

.stat-icon--warning {
  color: var(--ss-warning);
}

.stat-icon--gold {
  color: var(--ss-gold);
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

.panel-card {
  height: 100%;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg) !important;
  background: var(--ss-surface);
  box-shadow: var(--ss-shadow-sm);
}

.subject-panel {
  height: auto;
  margin-top: var(--ss-space-6);
}

.panel-title {
  padding: var(--ss-space-5) var(--ss-space-5) 0;
  color: var(--ss-text);
  font-size: var(--ss-font-size-lg);
  font-weight: 700;
  white-space: normal;
}

.table-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--ss-space-3);
}

.panel-body {
  padding: var(--ss-space-4) var(--ss-space-5) var(--ss-space-5);
  color: var(--ss-text-muted);
}

.table-body {
  padding-top: var(--ss-space-2);
}

.chart-container {
  max-height: 440px;
  padding-right: var(--ss-space-2);
  overflow-y: auto;
}

.session-bar-wrapper {
  margin-bottom: var(--ss-space-5);
}

.session-bar-wrapper:last-child {
  margin-bottom: 0;
}

.session-info {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--ss-space-3);
  margin-bottom: var(--ss-space-2);
}

.session-subject {
  color: var(--ss-text);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.session-duration {
  flex: 0 0 auto;
  color: var(--ss-mint);
  font-size: var(--ss-font-size-sm);
  font-weight: 600;
}

.session-bar-container {
  width: 100%;
  height: 14px;
  margin-bottom: var(--ss-space-1);
  overflow: hidden;
  border-radius: var(--ss-radius-pill);
  background: var(--ss-surface-variant);
}

.session-bar {
  height: 100%;
  min-width: 6px;
  border-radius: var(--ss-radius-pill);
  transition: width var(--ss-transition-slow);
}

.session-date {
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-xs);
}

.productivity-slider {
  margin-top: var(--ss-space-2);
}

.log-button {
  min-height: 48px;
  font-weight: 700;
}

.subject-list {
  max-height: 320px;
  padding-right: var(--ss-space-2);
  overflow-y: auto;
}

.subject-item {
  margin-bottom: var(--ss-space-5);
}

.subject-item:last-child {
  margin-bottom: 0;
}

.subject-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--ss-space-3);
  margin-bottom: var(--ss-space-2);
}

.subject-name {
  color: var(--ss-text);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.subject-hours {
  flex: 0 0 auto;
  color: var(--ss-mint);
  font-size: var(--ss-font-size-sm);
  font-weight: 600;
}

.sessions-table {
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: var(--ss-bg-elevated);
  color: var(--ss-text);
}

.notes-cell {
  display: block;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.state-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ss-space-3);
  padding: var(--ss-space-8) var(--ss-space-6);
  border: 1px dashed var(--ss-border-strong);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-surface);
  text-align: center;
}

.loading-panel {
  margin-bottom: var(--ss-space-6);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ss-space-2);
  padding: var(--ss-space-8) var(--ss-space-4);
  text-align: center;
}

.state-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  margin-bottom: var(--ss-space-2);
  border: 1px solid var(--ss-border);
  border-radius: 50%;
  background: var(--ss-surface-variant);
  color: var(--ss-primary);
}

.state-title {
  margin: 0;
  color: var(--ss-text);
  font-size: var(--ss-font-size-base);
  font-weight: 700;
}

.state-text {
  max-width: 400px;
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: 1.6;
}

@media (max-width: 599px) {
  .progress-tracker-page {
    padding: var(--ss-space-6) var(--ss-space-3) var(--ss-space-12);
  }

  .page-title {
    font-size: var(--ss-font-size-2xl);
  }

  .stat-body {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--ss-space-3);
    padding: var(--ss-space-4);
  }

  .stat-value {
    font-size: var(--ss-font-size-xl);
  }

  .panel-title {
    padding: var(--ss-space-4) var(--ss-space-4) 0;
  }

  .panel-body {
    padding: var(--ss-space-4);
  }
}

@media (prefers-reduced-motion: reduce) {
  .stat-card,
  .session-bar {
    transition: none;
  }

  .stat-card:hover {
    transform: none;
  }
}
</style>
