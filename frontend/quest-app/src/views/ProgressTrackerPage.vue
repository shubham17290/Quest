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

      <v-row v-if="hasLoaded" class="stats-row">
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

      <v-alert
        v-if="loadError && !loading"
        type="error"
        variant="tonal"
        role="alert"
        class="load-error"
      >
        {{ loadError }}
        <template v-slot:append>
          <v-btn variant="text" :loading="loading" @click="fetchSessions">
            Retry
          </v-btn>
        </template>
      </v-alert>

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
                <p class="state-title">
                  {{ loadError ? "Couldn't load sessions" : "No sessions yet" }}
                </p>
                <p class="state-text">
                  {{
                    loadError
                      ? "Use Retry above to load your activity."
                      : "Log your first study session to see your activity here."
                  }}
                </p>
              </div>
              <div v-else class="chart-container">
                <div class="chart-legend" aria-label="Bar colour legend: productivity from 1 to 5">
                  <span
                    v-for="level in [1, 2, 3, 4, 5]"
                    :key="level"
                    class="legend-item"
                  >
                    <span
                      class="legend-swatch"
                      :style="{ backgroundColor: getProductivityColor(level) }"
                    />
                    Productivity {{ level }}/5
                  </span>
                </div>
                <div
                  v-for="(session, index) in recentSessions"
                  :key="index"
                  class="session-bar-wrapper"
                >
                  <div class="session-info">
                    <span class="session-subject">{{ session.subject }}</span>
                    <span class="session-duration">
                      {{ session.duration }} min · Productivity
                      {{ session.productivity }}/5
                    </span>
                  </div>
                  <div
                    class="session-bar-container"
                    role="img"
                    :aria-label="`${session.subject}: ${session.duration} minutes, productivity ${session.productivity} of 5, on ${formatDate(session.date)}`"
                  >
                    <div
                      class="session-bar"
                      :style="{
                        width: `${maxDuration > 0 ? Math.min(100, ((session.duration || 0) / maxDuration) * 100) : 0}%`,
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
              <v-form ref="sessionForm" @submit.prevent="logSession">
                <v-text-field
                  v-model="newSession.subject"
                  label="Subject *"
                  variant="outlined"
                  density="comfortable"
                  :rules="[rules.requiredTrim]"
                />
                <v-text-field
                  v-model.number="newSession.duration"
                  label="Duration (minutes) *"
                  type="number"
                  variant="outlined"
                  density="comfortable"
                  min="1"
                  max="1440"
                  hint="1–1440 minutes (24 hours max)"
                  persistent-hint
                  validate-on="blur"
                  :rules="[rules.required, rules.positiveDuration]"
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
                  type="submit"
                  class="log-button"
                  :loading="savingSession"
                  :disabled="savingSession"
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
                <p class="state-title">
                  {{ loadError ? "Couldn't load sessions" : "Nothing to show yet" }}
                </p>
                <p class="state-text">
                  {{
                    loadError
                      ? "Use Retry above to load your subject breakdown."
                      : "Your subject breakdown will appear after you log a session."
                  }}
                </p>
              </div>
              <div v-else class="subject-list">
                <div
                  v-for="subject in subjectStats"
                  :key="subject.key"
                  class="subject-item"
                >
                  <div class="subject-header">
                    <span class="subject-name">{{ subject.name }}</span>
                    <span class="subject-hours">{{ formatSubjectDuration(subject.minutes) }} ({{ subjectPercent(subject) }}%)</span>
                  </div>
                  <v-progress-linear
                    :model-value="subjectPercent(subject)"
                    :aria-label="`${subject.name}: ${subject.minutes} minutes, ${subjectPercent(subject)} percent of total study time`"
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
                :loading="loading"
                :disabled="loading"
                aria-label="Refresh study sessions"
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
                :no-data-text="loadError ? `Could not load sessions — use Retry above.` : `No study sessions logged yet.`"
              >
                <template v-slot:[`item.date`]="{ item }">
                  {{ formatDateTime(item.date) }}
                </template>
                <template v-slot:[`item.productivity`]="{ item }">
                  <v-rating
                    :model-value="item.productivity"
                    :aria-label="`${item.subject} productivity: ${item.productivity} of 5`"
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

    <v-snackbar v-model="snackbar" :color="snackbarColor" :timeout="snackbarColor === 'error' ? 6000 : 3000">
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
      hasLoaded: false,
      loading: false,
      loadError: null,
      savingSession: false,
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
        required: (value) =>
          (value !== null && value !== undefined && value !== "") ||
          "Required.",
        requiredTrim: (value) =>
          !!(value && String(value).trim()) || "Required.",
        positiveDuration: (value) =>
          (Number(value) > 0 && Number(value) <= 1440) ||
          "Enter a duration between 1 and 1440 minutes.",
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
    totalMinutes() {
      return this.sessions.reduce(
        (sum, s) => sum + (Number(s.duration) || 0),
        0,
      );
    },
    totalHours() {
      return Math.round((this.totalMinutes / 60) * 10) / 10;
    },
    averageProductivity() {
      if (this.sessions.length === 0) return 0;
      const avg =
        this.sessions.reduce((sum, s) => sum + (Number(s.productivity) || 0), 0) /
        this.sessions.length;
      return Math.round(avg * 10) / 10;
    },
    currentStreak() {
      const days = [
        ...new Set(
          this.sessions
            .map((s) => {
              const d = new Date(s.date);
              if (Number.isNaN(d.getTime())) return null;
              d.setHours(0, 0, 0, 0);
              return d.getTime();
            })
            .filter((t) => t !== null),
        ),
      ].sort((a, b) => b - a);
      if (days.length === 0) return 0;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const dayMs = 1000 * 60 * 60 * 24;
      // Streak must end today or yesterday, otherwise it has expired.
      if (Math.round((today.getTime() - days[0]) / dayMs) > 1) return 0;
      let streak = 1;
      for (let i = 1; i < days.length; i++) {
        if (Math.round((days[i - 1] - days[i]) / dayMs) === 1) streak++;
        else break;
      }
      return streak;
    },
    recentSessions() {
      return [...this.sessions]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 10);
    },
    maxDuration() {
      return Math.max(...this.recentSessions.map((s) => Number(s.duration) || 0), 60);
    },
    subjectStats() {
      const stats = {};

      this.sessions.forEach((session) => {
        if (!stats[session.subject]) {
          stats[session.subject] = 0;
        }
        stats[session.subject] += Number(session.duration) || 0;
      });

      // Keep raw minutes: percentages/display derived from rounded hours
      // would report a short session (e.g. 2 minutes) as 0%.
      const sorted = Object.entries(stats)
        .map(([name, minutes]) => ({ key: name, name, minutes }))
        .sort(
          (a, b) => b.minutes - a.minutes || a.name.localeCompare(b.name),
        );
      const top = sorted.slice(0, 5);
      const rest = sorted.slice(5);
      if (rest.length > 0) {
        top.push({
          key: "__other__",
          name: "Other",
          minutes: rest.reduce((sum, s) => sum + s.minutes, 0),
        });
      }
      return top;
    },
  },
  created() {
    this.fetchSessions();
  },
  methods: {
    assertSuccess(data) {
      // Explicit success:false is a failure; a missing success field with
      // valid data is treated as success.
      if (data && data.success === false) {
        throw new Error(data.message || "Request failed");
      }
    },
    async fetchSessions() {
      this.loading = true;
      this.loadError = null;
      try {
        const response = await api.get("/study-sessions", {
          headers: { Authorization: `Bearer ${this.token}` },
        });
        this.assertSuccess(response.data);
        if (!response.data || !Array.isArray(response.data.sessions)) {
          throw new Error("Error fetching sessions");
        }
        this.sessions = response.data.sessions;
        this.hasLoaded = true;
      } catch (error) {
        this.loadError =
          "We couldn't load your study sessions. Check your connection and try again.";
        this.showSnackbar("Error fetching sessions", "error");
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    async logSession() {
      if (this.savingSession) return;
      const { valid } = await this.$refs.sessionForm.validate();
      if (!valid) return;
      this.savingSession = true;
      try {
        const { data } = await api.post(
          "/study-sessions",
          {
            subject: this.newSession.subject.trim(),
            duration: Number(this.newSession.duration),
            notes: (this.newSession.notes || "").trim(),
            productivity: this.newSession.productivity,
          },
          {
            headers: { Authorization: `Bearer ${this.token}` },
          },
        );
        this.assertSuccess(data);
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
      } finally {
        this.savingSession = false;
      }
    },
    subjectPercent(subject) {
      if (!this.totalMinutes || this.totalMinutes <= 0) return 0;
      // From raw minutes, to one decimal so a small-but-real share is not
      // rounded down to a false 0%.
      const percent = (subject.minutes / this.totalMinutes) * 100;
      return Math.min(100, Math.max(0, Math.round(percent * 10) / 10));
    },
    formatSubjectDuration(minutes) {
      const total = Math.round(Number(minutes) || 0);
      if (total < 60) return `${total} min`;
      const hours = Math.floor(total / 60);
      const remainder = total % 60;
      return remainder ? `${hours}h ${remainder}m` : `${hours}h`;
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

.load-error { margin-bottom: var(--ss-space-6); }
.chart-legend { display: flex; flex-wrap: wrap; gap: var(--ss-space-2) var(--ss-space-4); margin-bottom: var(--ss-space-4); color: var(--ss-text-subtle); font-size: var(--ss-font-size-xs); }
.legend-item { display: inline-flex; align-items: center; gap: var(--ss-space-1); }
.legend-swatch { width: 12px; height: 12px; border-radius: 3px; }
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
