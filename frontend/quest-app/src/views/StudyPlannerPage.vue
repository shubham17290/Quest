<template>
  <div class="study-planner-page">
    <v-container class="planner-container">
      <header class="page-header">
        <p class="page-eyebrow">Schedule</p>
        <h1 class="page-title">Study Planner</h1>
        <p class="page-subtitle">Plan and organize your study schedule.</p>
      </header>

      <div v-if="loading" class="state-panel loading-panel" role="status">
        <v-progress-circular indeterminate color="primary" size="48" />
        <p class="state-text">Loading your events…</p>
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
          <v-btn variant="text" :loading="loading" @click="fetchEvents">
            Retry
          </v-btn>
        </template>
      </v-alert>

      <v-row>
        <v-col cols="12" lg="8">
          <v-card class="panel-card calendar-panel" elevation="0">
            <div class="calendar-nav">
              <v-btn
                icon
                variant="text"
                size="small"
                aria-label="Previous month"
                @click="previousMonth"
              >
                <v-icon>mdi-chevron-left</v-icon>
              </v-btn>
              <h2 class="calendar-month">{{ currentMonthYear }}</h2>
              <v-btn
                icon
                variant="text"
                size="small"
                aria-label="Next month"
                @click="nextMonth"
              >
                <v-icon>mdi-chevron-right</v-icon>
              </v-btn>
            </div>

            <div class="calendar">
              <div class="calendar-header" aria-hidden="true">
                <div
                  v-for="day in daysOfWeek"
                  :key="day"
                  class="calendar-day-header"
                >
                  {{ day }}
                </div>
              </div>
              <div class="calendar-body" role="grid" :aria-label="`Calendar for ${currentMonthYear}`">
                <div
                  v-for="(day, index) in calendarDays"
                  :key="index"
                  class="calendar-day"
                  :class="{
                    'other-month': day.otherMonth,
                    today: day.isToday,
                    'has-events': day.events.length > 0,
                  }"
                  role="button"
                  :tabindex="day.otherMonth ? -1 : 0"
                  :aria-current="day.isToday ? 'date' : undefined"
                  :aria-label="`${day.fullDate}${day.isToday ? ', today' : ''}, ${day.events.length} event${day.events.length === 1 ? '' : 's'}`"
                  @click="selectDay(day)"
                  @keydown.enter.prevent="selectDay(day)"
                  @keydown.space.prevent="selectDay(day)"
                >
                  <div class="day-number">{{ day.day }}</div>
                  <div class="day-events">
                    <v-chip
                      v-for="event in day.events.slice(0, 2)"
                      :key="event._id"
                      size="x-small"
                      variant="tonal"
                      :color="event.color"
                      class="event-chip"
                    >
                      {{ event.title }}
                    </v-chip>
                    <span v-if="day.events.length > 2" class="more-events">
                      +{{ day.events.length - 2 }} more
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" lg="4">
          <v-card class="panel-card" elevation="0">
            <v-card-title class="panel-title">Create Event</v-card-title>
            <v-card-text class="panel-body">
              <v-form ref="eventForm" @submit.prevent="createEvent">
                <v-text-field
                  ref="eventTitle"
                  v-model="newEvent.title"
                  label="Event Title *"
                  variant="outlined"
                  density="comfortable"
                  :rules="[rules.requiredTrim]"
                />
                <v-textarea
                  v-model="newEvent.description"
                  label="Description"
                  variant="outlined"
                  rows="2"
                  density="comfortable"
                />
                <v-select
                  v-model="newEvent.category"
                  :items="categories"
                  label="Category *"
                  variant="outlined"
                  density="comfortable"
                  :rules="[rules.required]"
                />
                <v-text-field
                  v-model="newEvent.startDate"
                  label="Start Date & Time *"
                  type="datetime-local"
                  variant="outlined"
                  density="comfortable"
                  :rules="[rules.required]"
                />
                <v-text-field
                  v-model="newEvent.endDate"
                  label="End Date & Time *"
                  type="datetime-local"
                  variant="outlined"
                  density="comfortable"
                  :rules="[rules.required, rules.endAfterStart]"
                />
                <v-checkbox
                  v-model="newEvent.allDay"
                  label="All Day Event"
                  density="comfortable"
                  color="primary"
                  hint="Sets the event to 00:00–23:59 on the chosen day."
                  persistent-hint
                  @update:model-value="onAllDayChange"
                />
                <v-select
                  v-model="newEvent.color"
                  :items="colors"
                  label="Color"
                  variant="outlined"
                  density="comfortable"
                >
                  <template v-slot:item="{ props, item }">
                    <v-list-item v-bind="props">
                      <template v-slot:prepend>
                        <v-icon :color="item.value">mdi-circle</v-icon>
                      </template>
                    </v-list-item>
                  </template>
                </v-select>
                <v-btn
                  color="primary"
                  block
                  size="large"
                  type="submit"
                  class="create-button"
                  :loading="creatingEvent"
                  :disabled="creatingEvent"
                >
                  Create Event
                </v-btn>
              </v-form>
            </v-card-text>
          </v-card>

          <v-card class="panel-card upcoming-panel" elevation="0">
            <v-card-title class="panel-title">Upcoming Events</v-card-title>
            <v-card-text class="panel-body">
              <div v-if="upcomingEvents.length === 0" class="empty-state">
                <span class="state-icon">
                  <v-icon size="32">mdi-calendar-blank-outline</v-icon>
                </span>
                <p class="state-title">
                  {{ loadError ? "Couldn't load events" : "No upcoming events" }}
                </p>
                <p class="state-text">
                  {{
                    loadError
                      ? "Use Retry above to load your events."
                      : "Events you schedule will appear here."
                  }}
                </p>
              </div>
              <div v-else class="upcoming-events">
                <div
                  v-for="event in upcomingEvents"
                  :key="event._id"
                  class="upcoming-event upcoming-event--clickable"
                  role="button"
                  tabindex="0"
                  :aria-label="`View ${event.title}${isOngoing(event) ? ', ongoing now' : ''}, starts ${formatDateTime(event.startDate)}`"
                  @click="openEventDay(event)"
                  @keydown.enter.prevent="openEventDay(event)"
                  @keydown.space.prevent="openEventDay(event)"
                >
                  <span
                    class="event-color-bar"
                    :style="{ backgroundColor: event.color }"
                  />
                  <div class="upcoming-event-text">
                    <div class="upcoming-event-title">{{ event.title }}</div>
                    <div class="upcoming-event-time">
                      {{ isOngoing(event) ? "Ongoing · ends " : "" }}{{ formatDateTime(isOngoing(event) ? event.endDate : event.startDate) }}
                    </div>
                  </div>
                  <v-btn
                    icon
                    size="x-small"
                    variant="text"
                    color="error"
                    :aria-label="`Delete ${event.title}`"
                    :disabled="deletingEvent"
                    @click.stop="confirmDeleteEvent(event)"
                  >
                    <v-icon size="small">mdi-delete</v-icon>
                  </v-btn>
                </div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-container>

    <v-dialog v-model="dayDialog" max-width="600px" :aria-label="selectedDay ? `Events on ${selectedDay.fullDate}` : 'Events'">
      <v-card v-if="selectedDay" class="dialog-card">
        <v-card-title class="dialog-title">
          Events on {{ selectedDay.fullDate }}
        </v-card-title>
        <v-card-text class="dialog-body">
          <div v-if="selectedDay.events.length === 0" class="empty-state">
            <span class="state-icon">
              <v-icon size="32">mdi-calendar-blank</v-icon>
            </span>
            <p class="state-title">No events scheduled</p>
            <p class="state-text">
              Nothing is planned for this day yet. Add an event for
              {{ selectedDay.fullDate }} below.
            </p>
          </div>
          <div v-else class="day-event-list">
            <div
              v-for="event in selectedDay.events"
              :key="event._id"
              class="day-event"
            >
              <span
                class="event-color-bar"
                :style="{ backgroundColor: event.color }"
              />
              <div class="day-event-text">
                <div class="day-event-title">{{ event.title }}</div>
                <p v-if="event.description" class="day-event-description">
                  {{ event.description }}
                </p>
                <p class="day-event-time">
                  {{ formatDateTime(event.startDate) }} –
                  {{ formatDateTime(event.endDate) }}
                </p>
              </div>
              <v-btn
                icon
                size="small"
                variant="text"
                color="error"
                :aria-label="`Delete ${event.title}`"
                @click.stop="confirmDeleteEvent(event)"
              >
                <v-icon>mdi-delete</v-icon>
              </v-btn>
            </div>
          </div>
        </v-card-text>
        <v-card-actions class="dialog-actions">
          <v-btn color="primary" variant="elevated" @click="addEventForSelectedDay">
            Add Event
          </v-btn>
          <v-spacer />
          <v-btn color="primary" variant="text" @click="dayDialog = false">
            Close
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="deleteDialog" max-width="400px" :aria-label="selectedEvent ? `Confirm delete ${selectedEvent.title}` : 'Confirm delete'">
      <v-card class="dialog-card">
        <v-card-title class="dialog-title">Confirm Delete</v-card-title>
        <v-form @submit.prevent="deleteEvent">
        <v-card-text class="dialog-body">
          Are you sure you want to delete
          {{ selectedEvent ? `“${selectedEvent.title}”` : "this event" }}?
        </v-card-text>
        <v-card-actions class="dialog-actions">
          <v-spacer />
          <v-btn color="secondary" variant="text" :disabled="deletingEvent" @click="deleteDialog = false">
            Cancel
          </v-btn>
          <v-btn color="error" variant="elevated" type="submit" :loading="deletingEvent" :disabled="deletingEvent">
            Delete
          </v-btn>
        </v-card-actions>
        </v-form>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar" :color="snackbarColor" :timeout="snackbarColor === 'error' ? 6000 : 3000">
      {{ snackbarText }}
    </v-snackbar>
  </div>
</template>

<script>
import api from "../api";
import { mapState } from "vuex";

export default {
  name: "StudyPlannerPage",
  data() {
    return {
      currentMonth: new Date().getMonth(),
      currentYear: new Date().getFullYear(),
      events: [],
      loading: false,
      loadError: null,
      creatingEvent: false,
      deletingEvent: false,
      daysOfWeek: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      categories: [
        "Study",
        "Exam",
        "Assignment",
        "Project",
        "Meeting",
        "Other",
      ],
      colors: [
        { title: "Emerald", value: "#047857" },
        { title: "Blue", value: "#3949ab" },
        { title: "Red", value: "#c62828" },
        { title: "Green", value: "#2e7d32" },
        { title: "Orange", value: "#fb8c00" },
        { title: "Purple", value: "#8e24aa" },
        { title: "Teal", value: "#00897b" },
      ],
      newEvent: {
        title: "",
        description: "",
        startDate: "",
        endDate: "",
        category: "Study",
        color: "#047857",
        allDay: false,
      },
      dayDialog: false,
      deleteDialog: false,
      selectedDay: null,
      selectedEvent: null,
      rules: {
        required: (value) => !!value || "Required.",
        requiredTrim: (value) =>
          !!(value && String(value).trim()) || "Required.",
        endAfterStart: (value) => {
          if (!value || !this.newEvent.startDate) return true;
          return (
            new Date(value) > new Date(this.newEvent.startDate) ||
            "End must be after start."
          );
        },
      },
      snackbar: false,
      snackbarText: "",
      snackbarColor: "success",
    };
  },
  computed: {
    ...mapState(["token"]),
    currentMonthYear() {
      const date = new Date(this.currentYear, this.currentMonth);
      return date.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      });
    },
    calendarDays() {
      const firstDay = new Date(this.currentYear, this.currentMonth, 1);
      const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
      const prevMonthLastDay = new Date(this.currentYear, this.currentMonth, 0);

      const days = [];
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      for (let i = firstDay.getDay(); i > 0; i--) {
        const day = prevMonthLastDay.getDate() - i + 1;
        const date = new Date(this.currentYear, this.currentMonth - 1, day);
        days.push({
          day,
          date,
          fullDate: date.toLocaleDateString(),
          otherMonth: true,
          isToday: false,
          events: this.getEventsForDate(date),
        });
      }

      for (let day = 1; day <= lastDay.getDate(); day++) {
        const date = new Date(this.currentYear, this.currentMonth, day);
        date.setHours(0, 0, 0, 0);
        days.push({
          day,
          date,
          fullDate: date.toLocaleDateString(),
          otherMonth: false,
          isToday: date.getTime() === today.getTime(),
          events: this.getEventsForDate(date),
        });
      }

      const remainingDays = 42 - days.length;
      for (let day = 1; day <= remainingDays; day++) {
        const date = new Date(this.currentYear, this.currentMonth + 1, day);
        days.push({
          day,
          date,
          fullDate: date.toLocaleDateString(),
          otherMonth: true,
          isToday: false,
          events: this.getEventsForDate(date),
        });
      }

      return days;
    },
    upcomingEvents() {
      const now = new Date();
      return this.events
        .filter((e) => new Date(e.endDate) >= now)
        .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
        .slice(0, 5);
    },
  },
  created() {
    this.fetchEvents();
  },
  methods: {
    async fetchEvents() {
      this.loading = true;
      this.loadError = null;
      try {
        const response = await api.get("/events", {
          headers: { Authorization: `Bearer ${this.token}` },
        });
        if (!response.data.success) {
          throw new Error(response.data.message || "Error fetching events");
        }
        this.events = response.data.events || [];
      } catch (error) {
        this.loadError =
          "We couldn't load your events. Check your connection and try again.";
        this.showSnackbar("Error fetching events", "error");
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    toLocalInput(date) {
      const pad = (n) => String(n).padStart(2, "0");
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
    },
    onAllDayChange(value) {
      if (!value) return;
      const base = this.newEvent.startDate
        ? new Date(this.newEvent.startDate)
        : new Date();
      if (Number.isNaN(base.getTime())) return;
      const start = new Date(base);
      start.setHours(0, 0, 0, 0);
      const endBase = this.newEvent.endDate
        ? new Date(this.newEvent.endDate)
        : base;
      const end = new Date(
        Number.isNaN(endBase.getTime()) ? base : endBase,
      );
      end.setHours(23, 59, 0, 0);
      if (end <= start) {
        end.setTime(start.getTime());
        end.setHours(23, 59, 0, 0);
      }
      this.newEvent.startDate = this.toLocalInput(start);
      this.newEvent.endDate = this.toLocalInput(end);
    },
    isOngoing(event) {
      const now = new Date();
      return new Date(event.startDate) <= now && new Date(event.endDate) >= now;
    },
    openEventDay(event) {
      const date = new Date(event.startDate);
      this.selectedDay = {
        date,
        fullDate: date.toLocaleDateString(),
        events: this.getEventsForDate(date),
      };
      this.dayDialog = true;
    },
    addEventForSelectedDay() {
      if (!this.selectedDay) return;
      const start = new Date(this.selectedDay.date);
      start.setHours(9, 0, 0, 0);
      const end = new Date(this.selectedDay.date);
      end.setHours(10, 0, 0, 0);
      this.newEvent.startDate = this.toLocalInput(start);
      this.newEvent.endDate = this.toLocalInput(end);
      this.newEvent.allDay = false;
      this.dayDialog = false;
      this.$nextTick(() => {
        const field = this.$refs.eventTitle;
        if (field && field.focus) field.focus();
        if (field && field.$el) {
          field.$el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    },
    async createEvent() {
      if (this.creatingEvent) return;
      if (this.newEvent.allDay) this.onAllDayChange(true);
      const { valid } = await this.$refs.eventForm.validate();
      if (!valid) return;
      if (
        !(new Date(this.newEvent.endDate) > new Date(this.newEvent.startDate))
      ) {
        this.showSnackbar("End must be after start", "error");
        return;
      }
      this.creatingEvent = true;
      try {
        await api.post(
          "/events",
          {
            title: this.newEvent.title.trim(),
            description: (this.newEvent.description || "").trim(),
            startDate: this.newEvent.startDate,
            endDate: this.newEvent.endDate,
            category: this.newEvent.category,
            color: this.newEvent.color,
            allDay: this.newEvent.allDay,
          },
          { headers: { Authorization: `Bearer ${this.token}` } },
        );
        this.showSnackbar("Event created successfully", "success");
        this.newEvent = {
          title: "",
          description: "",
          startDate: "",
          endDate: "",
          category: "Study",
          color: "#047857",
          allDay: false,
        };
        this.fetchEvents();
      } catch (error) {
        this.showSnackbar("Error creating event", "error");
        console.error(error);
      } finally {
        this.creatingEvent = false;
      }
    },
    confirmDeleteEvent(event) {
      this.selectedEvent = event;
      this.deleteDialog = true;
    },
    async deleteEvent() {
      if (this.deletingEvent || !this.selectedEvent) return;
      this.deletingEvent = true;
      try {
        await api.delete(`/events/${this.selectedEvent._id}`, {
          headers: { Authorization: `Bearer ${this.token}` },
        });
        this.showSnackbar("Event deleted successfully", "success");
        this.deleteDialog = false;
        this.dayDialog = false;
        this.fetchEvents();
      } catch (error) {
        this.showSnackbar("Error deleting event", "error");
        console.error(error);
      } finally {
        this.deletingEvent = false;
      }
    },
    getEventsForDate(date) {
      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);

      return this.events.filter((event) => {
        const eventStart = new Date(event.startDate);
        const eventEnd = new Date(event.endDate);
        return (
          (eventStart >= dayStart && eventStart <= dayEnd) ||
          (eventEnd >= dayStart && eventEnd <= dayEnd) ||
          (eventStart <= dayStart && eventEnd >= dayEnd)
        );
      });
    },
    selectDay(day) {
      this.selectedDay = day;
      this.dayDialog = true;
    },
    previousMonth() {
      if (this.currentMonth === 0) {
        this.currentMonth = 11;
        this.currentYear--;
      } else {
        this.currentMonth--;
      }
    },
    nextMonth() {
      if (this.currentMonth === 11) {
        this.currentMonth = 0;
        this.currentYear++;
      } else {
        this.currentMonth++;
      }
    },
    formatDateTime(date) {
      const parsed = new Date(date);
      return Number.isNaN(parsed.getTime())
        ? "No date"
        : parsed.toLocaleString();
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
.study-planner-page {
  min-height: 100vh;
  width: 100%;
  padding: var(--ss-space-10) var(--ss-space-4) var(--ss-space-16);
  background:
    radial-gradient(720px 360px at 12% -80px, rgba(52, 211, 153, 0.14), transparent 65%),
    radial-gradient(640px 320px at 92% 0, rgba(214, 178, 94, 0.08), transparent 60%),
    var(--ss-bg);
  color: var(--ss-text);
}

.planner-container {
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

.panel-card {
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg) !important;
  background: var(--ss-surface);
  box-shadow: var(--ss-shadow-sm);
}

.calendar-panel {
  height: 100%;
  padding: var(--ss-space-5);
}

.upcoming-panel {
  margin-top: var(--ss-space-6);
}

.panel-title {
  padding: var(--ss-space-5) var(--ss-space-5) 0;
  color: var(--ss-text);
  font-size: var(--ss-font-size-lg);
  font-weight: 700;
}

.panel-body {
  padding: var(--ss-space-4) var(--ss-space-5) var(--ss-space-5);
  color: var(--ss-text-muted);
}

.calendar-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--ss-space-5);
}

.calendar-month {
  margin: 0;
  color: var(--ss-text);
  font-size: var(--ss-font-size-xl);
  font-weight: 800;
  text-align: center;
}

.calendar {
  width: 100%;
}

.calendar-header {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: var(--ss-space-2);
  margin-bottom: var(--ss-space-2);
}

.calendar-day-header {
  padding: var(--ss-space-2) 0;
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-xs);
  font-weight: 700;
  letter-spacing: 0.1em;
  text-align: center;
  text-transform: uppercase;
}

.calendar-body {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: var(--ss-space-2);
}

.calendar-day {
  min-height: 104px;
  padding: var(--ss-space-2);
  overflow: hidden;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: var(--ss-bg-elevated);
  cursor: pointer;
  transition:
    border-color var(--ss-transition-fast),
    background var(--ss-transition-fast),
    transform var(--ss-transition-fast);
}

.calendar-day:hover {
  border-color: var(--ss-border-strong);
  background: var(--ss-surface-hover);
  transform: translateY(-2px);
}

.calendar-day:focus-visible {
  outline: none;
  box-shadow: var(--ss-shadow-focus);
}

.calendar-day.other-month {
  opacity: 0.68;
}
.calendar-day.other-month .day-number {
  color: var(--ss-text-muted);
}

.calendar-day.today {
  border-color: var(--ss-primary);
  background: var(--ss-surface-variant);
}

.calendar-day.today .day-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--ss-primary);
  color: var(--ss-text-on-primary);
}

.day-number {
  margin-bottom: var(--ss-space-1);
  color: var(--ss-text);
  font-size: var(--ss-font-size-sm);
  font-weight: 700;
}

.day-events {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
}

.event-chip {
  max-width: 100%;
  font-size: 0.68rem;
}

.event-chip :deep(.v-chip__content) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.more-events {
  color: var(--ss-text-subtle);
  font-size: 0.68rem;
}

.create-button {
  min-height: 48px;
  font-weight: 700;
}

.upcoming-events {
  display: flex;
  flex-direction: column;
  gap: var(--ss-space-2);
  max-height: 320px;
  padding-right: var(--ss-space-1);
  overflow-y: auto;
}

.upcoming-event,
.day-event {
  display: flex;
  align-items: flex-start;
  gap: var(--ss-space-3);
  padding: var(--ss-space-3);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: var(--ss-bg-elevated);
}

.event-color-bar {
  flex: 0 0 auto;
  width: 4px;
  align-self: stretch;
  min-height: 36px;
  border-radius: var(--ss-radius-pill);
}

.upcoming-event-text,
.day-event-text {
  flex: 1;
  min-width: 0;
}

.upcoming-event-title,
.day-event-title {
  color: var(--ss-text);
  font-size: var(--ss-font-size-sm);
  font-weight: 700;
  overflow-wrap: anywhere;
}

.upcoming-event-time,
.day-event-time {
  margin: var(--ss-space-1) 0 0;
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-xs);
  line-height: 1.5;
}

.day-event-list {
  display: flex;
  flex-direction: column;
  gap: var(--ss-space-3);
}

.day-event-description {
  margin: var(--ss-space-1) 0 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: 1.55;
  overflow-wrap: anywhere;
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
.upcoming-event--clickable { cursor: pointer; }
.upcoming-event--clickable:hover { border-color: var(--ss-border-strong); }
.upcoming-event--clickable:focus-visible { outline: none; box-shadow: var(--ss-shadow-focus); }
.loading-panel {
  margin-bottom: var(--ss-space-6);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ss-space-2);
  padding: var(--ss-space-6) var(--ss-space-4);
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
  white-space: normal;
}

.dialog-body {
  padding: var(--ss-space-4) var(--ss-space-6);
  color: var(--ss-text-muted);
}

.dialog-actions {
  padding: var(--ss-space-3) var(--ss-space-4) var(--ss-space-4);
}

@media (max-width: 959px) {
  .calendar-day {
    min-height: 84px;
  }
}

@media (max-width: 599px) {
  .study-planner-page {
    padding: var(--ss-space-6) var(--ss-space-3) var(--ss-space-12);
  }

  .page-title {
    font-size: var(--ss-font-size-2xl);
  }

  .calendar-panel {
    padding: var(--ss-space-3);
  }

  .calendar-month {
    font-size: var(--ss-font-size-lg);
  }

  .calendar-header,
  .calendar-body {
    gap: 4px;
  }

  .calendar-day {
    min-height: 64px;
    padding: 5px;
    border-radius: var(--ss-radius-sm);
  }

  .calendar-day.today .day-number {
    width: 22px;
    height: 22px;
  }

  .day-number {
    font-size: var(--ss-font-size-xs);
  }

  .event-chip {
    display: none;
  }

  .calendar-day.has-events .day-events::after {
    content: "";
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--ss-primary);
  }

  .more-events {
    display: none;
  }

  .panel-title {
    padding: var(--ss-space-4) var(--ss-space-4) 0;
  }

  .panel-body {
    padding: var(--ss-space-4);
  }

  .dialog-title,
  .dialog-body {
    padding-right: var(--ss-space-4);
    padding-left: var(--ss-space-4);
  }
}

@media (prefers-reduced-motion: reduce) {
  .calendar-day {
    transition: none;
  }

  .calendar-day:hover {
    transform: none;
  }
}
</style>
