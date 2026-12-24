<template>
  <div class="profile-page">
    <div v-if="isLoading" class="loading-container" role="status">
      <v-progress-circular indeterminate color="primary" size="56" aria-label="Loading profile" />
      <p>Loading profile…</p>
    </div>

    <div v-else-if="loadError" class="loading-container" role="alert">
      <v-icon size="40" color="error">mdi-alert-circle-outline</v-icon>
      <p class="profile-error">{{ loadError }}</p>
      <v-btn color="primary" variant="elevated" @click="fetchUserProfile">
        Retry
      </v-btn>
    </div>

    <div v-else class="profile-container">
      <p v-if="errorMessage" class="profile-error" role="alert">
        {{ errorMessage }}
      </p>
      <header class="profile-header">
        <div class="avatar-container">
          <img
            :src="avatarSrc"
            :alt="user.name ? `${user.name}'s avatar` : 'Avatar'"
            class="avatar"
            @error="onAvatarError"
          />
          <button
            ref="avatarEditBtn"
            class="avatar-edit-btn"
            aria-label="Update avatar"
            @click="editAvatar"
            :disabled="isSaving"
          >
            <v-icon size="18">mdi-camera</v-icon>
          </button>
        </div>
        <p class="page-eyebrow">Account</p>
        <h1 class="user-name">{{ user.name }}</h1>
        <p class="user-email">{{ user.email }}</p>
      </header>

      <div class="profile-grid">
        <section class="profile-card">
          <div class="card-header">
            <span class="card-icon">
              <v-icon>mdi-account-outline</v-icon>
            </span>
            <h2>Personal Info</h2>
          </div>
          <div class="info-row">
            <label>Name</label>
            <div class="info-content">
              <input
                v-if="isEditingName"
                id="profile-name"
                ref="nameInput"
                v-model="newName"
                type="text"
                aria-label="Name"
                :disabled="isSaving"
                @keydown.enter.prevent="saveName"
                @keydown.esc.prevent="cancelName"
              />
              <span v-else>{{ user.name }}</span>
              <button
                ref="nameEditBtn"
                class="edit-btn"
                :aria-label="isEditingName ? 'Save name' : 'Edit name'"
                @click="isEditingName ? saveName() : editName()"
                :disabled="isSaving"
              >
                <v-icon size="16">
                  {{ isEditingName ? "mdi-check" : "mdi-pencil" }}
                </v-icon>
              </button>
              <button
                v-if="isEditingName"
                class="edit-btn"
                aria-label="Cancel editing name"
                @click="cancelName"
                :disabled="isSaving"
              >
                <v-icon size="16">mdi-close</v-icon>
              </button>
            </div>
          </div>
          <div class="info-row">
            <label>Mood</label>
            <div class="info-content">
              <input
                v-if="isEditingMood"
                id="profile-mood"
                ref="moodInput"
                v-model="newMood"
                type="text"
                aria-label="Mood"
                :disabled="isSaving"
                @keydown.enter.prevent="saveMood"
                @keydown.esc.prevent="cancelMood"
              />
              <span v-else>{{ user.mood || "Not set" }}</span>
              <button
                ref="moodEditBtn"
                class="edit-btn"
                :aria-label="isEditingMood ? 'Save mood' : 'Edit mood'"
                @click="isEditingMood ? saveMood() : editMood()"
                :disabled="isSaving"
              >
                <v-icon size="16">
                  {{ isEditingMood ? "mdi-check" : "mdi-pencil" }}
                </v-icon>
              </button>
              <button
                v-if="isEditingMood"
                class="edit-btn"
                aria-label="Cancel editing mood"
                @click="cancelMood"
                :disabled="isSaving"
              >
                <v-icon size="16">mdi-close</v-icon>
              </button>
            </div>
          </div>
        </section>

        <section class="profile-card">
          <div class="card-header">
            <span class="card-icon">
              <v-icon>mdi-book-open-variant</v-icon>
            </span>
            <h2>Courses</h2>
          </div>
          <div class="info-row full">
            <div class="tags-container" v-if="!isEditingCourses">
              <span
                v-for="(course, index) in user.courses"
                :key="`${course}-${index}`"
                class="tag"
              >
                {{ course }}
              </span>
              <span
                v-if="!user.courses || user.courses.length === 0"
                class="empty"
              >
                No courses
              </span>
            </div>
            <input
              v-else
              ref="coursesInput"
              v-model="newCourses"
              type="text"
              placeholder="comma separated"
              aria-label="Courses, comma separated"
              :disabled="isSaving"
              @keydown.enter.prevent="saveCourses"
              @keydown.esc.prevent="cancelCourses"
            />
            <div class="edit-actions">
              <button
                ref="coursesEditBtn"
                class="edit-btn edit-btn--wide"
                :aria-label="isEditingCourses ? 'Save courses' : 'Edit courses'"
                @click="isEditingCourses ? saveCourses() : editCourses()"
                :disabled="isSaving"
              >
                <v-icon size="16">
                  {{ isEditingCourses ? "mdi-check" : "mdi-pencil" }}
                </v-icon>
                {{ isEditingCourses ? "Save" : "Edit" }}
              </button>
              <button
                v-if="isEditingCourses"
                class="edit-btn edit-btn--wide"
                aria-label="Cancel editing courses"
                @click="cancelCourses"
                :disabled="isSaving"
              >
                <v-icon size="16">mdi-close</v-icon>
                Cancel
              </button>
            </div>
          </div>
        </section>

        <section class="profile-card">
          <div class="card-header">
            <span class="card-icon">
              <v-icon>mdi-lightbulb-outline</v-icon>
            </span>
            <h2>Interests</h2>
          </div>
          <div class="info-row full">
            <div class="tags-container" v-if="!isEditingInterests">
              <span
                v-for="(interest, index) in user.interests"
                :key="`${interest}-${index}`"
                class="tag"
              >
                {{ interest }}
              </span>
              <span
                v-if="!user.interests || user.interests.length === 0"
                class="empty"
              >
                No interests
              </span>
            </div>
            <input
              v-else
              ref="interestsInput"
              v-model="newInterests"
              type="text"
              placeholder="comma separated"
              aria-label="Interests, comma separated"
              :disabled="isSaving"
              @keydown.enter.prevent="saveInterests"
              @keydown.esc.prevent="cancelInterests"
            />
            <div class="edit-actions">
              <button
                ref="interestsEditBtn"
                class="edit-btn edit-btn--wide"
                :aria-label="isEditingInterests ? 'Save interests' : 'Edit interests'"
                @click="isEditingInterests ? saveInterests() : editInterests()"
                :disabled="isSaving"
              >
                <v-icon size="16">
                  {{ isEditingInterests ? "mdi-check" : "mdi-pencil" }}
                </v-icon>
                {{ isEditingInterests ? "Save" : "Edit" }}
              </button>
              <button
                v-if="isEditingInterests"
                class="edit-btn edit-btn--wide"
                aria-label="Cancel editing interests"
                @click="cancelInterests"
                :disabled="isSaving"
              >
                <v-icon size="16">mdi-close</v-icon>
                Cancel
              </button>
            </div>
          </div>
        </section>

        <section class="profile-card">
          <div class="card-header">
            <span class="card-icon">
              <v-icon>mdi-clock-outline</v-icon>
            </span>
            <h2>Available Times</h2>
          </div>
          <div class="info-row full">
            <div class="tags-container" v-if="!isEditingAvailableTimes">
              <span
                v-for="(time, index) in user.availableTimes"
                :key="`${time}-${index}`"
                class="tag"
              >
                {{ time }}
              </span>
              <span
                v-if="!user.availableTimes || user.availableTimes.length === 0"
                class="empty"
              >
                No times set
              </span>
            </div>
            <input
              v-else
              ref="availableTimesInput"
              v-model="newAvailableTimes"
              type="text"
              placeholder="comma separated"
              aria-label="Available times, comma separated"
              :disabled="isSaving"
              @keydown.enter.prevent="saveAvailableTimes"
              @keydown.esc.prevent="cancelAvailableTimes"
            />
            <div class="edit-actions">
              <button
                ref="availableTimesEditBtn"
                class="edit-btn edit-btn--wide"
                :aria-label="isEditingAvailableTimes ? 'Save available times' : 'Edit available times'"
                @click="
                  isEditingAvailableTimes
                    ? saveAvailableTimes()
                    : editAvailableTimes()
                "
                :disabled="isSaving"
              >
                <v-icon size="16">
                  {{ isEditingAvailableTimes ? "mdi-check" : "mdi-pencil" }}
                </v-icon>
                {{ isEditingAvailableTimes ? "Save" : "Edit" }}
              </button>
              <button
                v-if="isEditingAvailableTimes"
                class="edit-btn edit-btn--wide"
                aria-label="Cancel editing available times"
                @click="cancelAvailableTimes"
                :disabled="isSaving"
              >
                <v-icon size="16">mdi-close</v-icon>
                Cancel
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>

    <div
      v-if="isEditingAvatar"
      ref="avatarModal"
      class="modal"
      role="dialog"
      aria-modal="true"
      aria-label="Update avatar"
      @click.self="closeAvatarModal"
      @keydown.esc="closeAvatarModal"
      @keydown.tab="trapAvatarModalFocus"
    >
      <form class="modal-content" @submit.prevent="saveAvatar">
        <h2>Update Avatar</h2>
        <label class="modal-label" for="avatar-url">Image URL</label>
        <input
          id="avatar-url"
          ref="avatarInput"
          v-model="newAvatar"
          type="url"
          @input="avatarDirty = true"
          placeholder="https://example.com/avatar.png"
          :disabled="isSaving"
          :aria-invalid="!!avatarError"
          aria-describedby="avatar-url-error"
        />
        <p v-if="avatarError" id="avatar-url-error" class="profile-error" role="alert">
          {{ avatarError }}
        </p>
        <div class="modal-actions">
          <button type="submit" :disabled="isSaving" class="save-btn">
            {{ isSaving ? "Saving…" : "Save" }}
          </button>
          <button
            type="button"
            :disabled="isSaving"
            class="cancel"
            @click="closeAvatarModal"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>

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
import { safeHttpUrl, httpUrlRule } from "../utils/url";

export default {
  data() {
    return {
      user: {
        name: "",
        email: "",
        avatar: "",
        interests: [],
        availableTimes: [],
        courses: [],
        mood: "",
        groups: [],
      },
      isEditingName: false,
      newName: "",
      isEditingAvatar: false,
      newAvatar: "",
      isEditingInterests: false,
      newInterests: "",
      isEditingMood: false,
      newMood: "",
      isEditingAvailableTimes: false,
      newAvailableTimes: "",
      isEditingCourses: false,
      newCourses: "",
      isEditingGroups: false,
      newGroups: "",
      defaultAvatar: "/OIP.jpg",
      avatarLoadFailed: false,
      // Raw stored avatar + whether the user actually touched the field,
      // so saving an untouched relative/unsafe avatar never overwrites it.
      originalAvatar: "",
      avatarDirty: false,
      isLoading: true,
      loadError: "",
      errorMessage: "",
      avatarError: "",
      snackbar: false,
      snackbarText: "",
      snackbarColor: "success",
      isSaving: false,
      isSavingName: false,
      isSavingAvatar: false,
      isSavingInterests: false,
    };
  },
  computed: {
    ...mapState(["token"]),
    avatarSrc() {
      // Relative/unsafe stored values are not rendered; show the default
      // (the stored value itself is preserved unless the user changes it).
      if (this.avatarLoadFailed) return this.defaultAvatar;
      return safeHttpUrl(this.user.avatar) || this.defaultAvatar;
    },
  },
  watch: {
    "user.avatar"() {
      this.avatarLoadFailed = false;
    },
  },
  methods: {
    showSnackbar(text, color) {
      this.snackbarText = text;
      this.snackbarColor = color;
      this.snackbar = true;
    },
    assertSuccess(data) {
      if (data && data.success === false) {
        throw new Error(data.message || "Request failed");
      }
    },
    focusRef(name) {
      // Double tick: after save/cancel the trigger re-renders (and its
      // disabled state clears) before focus is returned to it.
      this.$nextTick(() => {
        this.$nextTick(() => {
          const el = this.$refs[name];
          if (el && typeof el.focus === "function") el.focus();
        });
      });
    },
    onAvatarError() {
      // Fall back to the default once; if the default itself fails, the
      // flag keeps src unchanged so there is no error loop.
      if (this.avatarLoadFailed) return;
      this.avatarLoadFailed = true;
    },
    parseTags(value) {
      const seen = new Set();
      return (value || "")
        .split(",")
        .map((item) => item.trim())
        .filter((item) => {
          if (!item) return false;
          const key = item.toLowerCase();
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
    },
    saveFailed(error, label) {
      console.error(label, error);
      this.errorMessage = "Could not save your changes. Please try again.";
      this.showSnackbar(this.errorMessage, "error");
    },
    // Redirect to login if no token is available
    redirectToLogin() {
      this.$router.push("/login");
    },

    // Fetch user profile from the API
    async fetchUserProfile() {
      const token = this.token || localStorage.getItem("token"); // Check token in Vuex or localStorage
      if (!token) {
        this.isLoading = false;
        this.redirectToLogin(); // If not authenticated, redirect to login
        return;
      }

      this.isLoading = true;
      this.loadError = "";
      this.errorMessage = "";
      try {
        const { data } = await api.get("/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        this.assertSuccess(data);
        if (!data.user) throw new Error("Profile missing from response");
        const fetched = data.user;
        this.user = {
          ...this.user,
          ...fetched,
          interests: Array.isArray(fetched.interests) ? fetched.interests : [],
          availableTimes: Array.isArray(fetched.availableTimes)
            ? fetched.availableTimes
            : [],
          courses: Array.isArray(fetched.courses) ? fetched.courses : [],
          groups: Array.isArray(fetched.groups) ? fetched.groups : [],
        };
        this.originalAvatar = this.user.avatar || "";
      } catch (error) {
        console.error("Error fetching user profile:", error);
        this.loadError =
          "Could not load your profile. Please check your connection and try again.";
      } finally {
        this.isLoading = false;
      }
    },

    // Edit and Save Methods for Profile Data
    editName() {
      this.isEditingName = true;
      this.newName = this.user.name;
      this.focusRef("nameInput");
    },
    cancelName() {
      if (this.isSaving) return;
      this.isEditingName = false;
      this.newName = this.user.name;
      this.focusRef("nameEditBtn");
    },
    async saveName() {
      if (this.isSaving) return;
      const name = (this.newName || "").trim();
      if (!name) {
        this.errorMessage = "Name cannot be blank.";
        this.showSnackbar(this.errorMessage, "error");
        this.focusRef("nameInput");
        return;
      }
      const token = localStorage.getItem("token");
      this.isSaving = true;
      this.errorMessage = "";
      try {
        const { data } = await api.put(
          "/profile",
          { name },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        this.assertSuccess(data);
        this.user.name = name;
        this.isEditingName = false;
        this.showSnackbar("Name saved", "success");
        this.focusRef("nameEditBtn");
      } catch (error) {
        this.saveFailed(error, "Error updating name:");
      } finally {
        this.isSaving = false;
      }
    },
    editAvatar() {
      this.isEditingAvatar = true;
      this.avatarError = "";
      this.originalAvatar = this.user.avatar || "";
      this.avatarDirty = false;
      // Only prefill a safe URL; a relative/unsafe stored value is not
      // echoed back, and is preserved untouched on save (see saveAvatar).
      this.newAvatar = safeHttpUrl(this.user.avatar) || "";
      this.focusRef("avatarInput");
    },
    closeAvatarModal() {
      if (this.isSaving) return;
      this.isEditingAvatar = false;
      this.avatarError = "";
      this.focusRef("avatarEditBtn");
    },
    trapAvatarModalFocus(event) {
      const modal = this.$refs.avatarModal;
      if (!modal) return;
      const focusable = modal.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    },
    async saveAvatar() {
      if (this.isSaving) return;
      if (!this.avatarDirty) {
        // Untouched: never overwrite the stored avatar (which may be a
        // relative/unsafe value shown as the default) with blank/default.
        this.user.avatar = this.originalAvatar;
        this.closeAvatarModal();
        this.showSnackbar("Avatar unchanged", "success");
        return;
      }
      const trimmed = (this.newAvatar || "").trim();
      const ruleResult = httpUrlRule(trimmed);
      if (ruleResult !== true) {
        this.avatarError = ruleResult;
        this.showSnackbar(ruleResult, "error");
        this.focusRef("avatarInput");
        return;
      }
      const avatar = trimmed ? safeHttpUrl(trimmed) : "";
      const token = localStorage.getItem("token");
      this.isSaving = true;
      this.errorMessage = "";
      this.avatarError = "";
      try {
        const { data } = await api.put(
          "/profile",
          { avatar },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        this.assertSuccess(data);
        this.user.avatar = avatar;
        this.originalAvatar = avatar;
        this.avatarDirty = false;
        this.isSaving = false;
        this.closeAvatarModal();
        this.showSnackbar("Avatar saved", "success");
      } catch (error) {
        this.saveFailed(error, "Error updating avatar:");
      } finally {
        this.isSaving = false;
      }
    },
    editInterests() {
      this.isEditingInterests = true;
      this.newInterests = (this.user.interests || []).join(", ");
      this.focusRef("interestsInput");
    },
    cancelInterests() {
      if (this.isSaving) return;
      this.isEditingInterests = false;
      this.newInterests = (this.user.interests || []).join(", ");
      this.focusRef("interestsEditBtn");
    },
    async saveInterests() {
      if (this.isSaving) return;
      const token = localStorage.getItem("token");
      this.isSaving = true;
      this.errorMessage = "";
      const updatedInterests = this.parseTags(this.newInterests);
      try {
        const { data } = await api.put(
          "/profile",
          { interests: updatedInterests },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        this.assertSuccess(data);
        this.user.interests = updatedInterests;
        this.isEditingInterests = false;
        this.showSnackbar("Interests saved", "success");
        this.focusRef("interestsEditBtn");
      } catch (error) {
        this.saveFailed(error, "Error updating interests:");
      } finally {
        this.isSaving = false;
      }
    },
    editMood() {
      this.isEditingMood = true;
      this.newMood = this.user.mood || "";
      this.focusRef("moodInput");
    },
    cancelMood() {
      if (this.isSaving) return;
      this.isEditingMood = false;
      this.newMood = this.user.mood || "";
      this.focusRef("moodEditBtn");
    },
    async saveMood() {
      if (this.isSaving) return;
      const mood = (this.newMood || "").trim();
      const token = localStorage.getItem("token");
      this.isSaving = true;
      this.errorMessage = "";
      try {
        const { data } = await api.put(
          "/profile",
          { mood },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        this.assertSuccess(data);
        this.user.mood = mood;
        this.isEditingMood = false;
        this.showSnackbar("Mood saved", "success");
        this.focusRef("moodEditBtn");
      } catch (error) {
        this.saveFailed(error, "Error updating mood:");
      } finally {
        this.isSaving = false;
      }
    },
    editAvailableTimes() {
      this.isEditingAvailableTimes = true;
      this.newAvailableTimes = (this.user.availableTimes || []).join(", ");
      this.focusRef("availableTimesInput");
    },
    cancelAvailableTimes() {
      if (this.isSaving) return;
      this.isEditingAvailableTimes = false;
      this.newAvailableTimes = (this.user.availableTimes || []).join(", ");
      this.focusRef("availableTimesEditBtn");
    },
    async saveAvailableTimes() {
      if (this.isSaving) return;
      const token = localStorage.getItem("token");
      this.isSaving = true;
      this.errorMessage = "";
      const updatedTimes = this.parseTags(this.newAvailableTimes);
      try {
        const { data } = await api.put(
          "/profile",
          { availableTimes: updatedTimes },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        this.assertSuccess(data);
        this.user.availableTimes = updatedTimes;
        this.isEditingAvailableTimes = false;
        this.showSnackbar("Available times saved", "success");
        this.focusRef("availableTimesEditBtn");
      } catch (error) {
        this.saveFailed(error, "Error updating available times:");
      } finally {
        this.isSaving = false;
      }
    },
    editCourses() {
      this.isEditingCourses = true;
      this.newCourses = (this.user.courses || []).join(", ");
      this.focusRef("coursesInput");
    },
    cancelCourses() {
      if (this.isSaving) return;
      this.isEditingCourses = false;
      this.newCourses = (this.user.courses || []).join(", ");
      this.focusRef("coursesEditBtn");
    },
    async saveCourses() {
      if (this.isSaving) return;
      const token = localStorage.getItem("token");
      this.isSaving = true;
      this.errorMessage = "";
      const updatedCourses = this.parseTags(this.newCourses);
      try {
        const { data } = await api.put(
          "/profile",
          { courses: updatedCourses },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        this.assertSuccess(data);
        this.user.courses = updatedCourses;
        this.isEditingCourses = false;
        this.showSnackbar("Courses saved", "success");
        this.focusRef("coursesEditBtn");
      } catch (error) {
        this.saveFailed(error, "Error updating courses:");
      } finally {
        this.isSaving = false;
      }
    },
    editGroups() {
      this.isEditingGroups = true;
      this.newGroups = (this.user.groups || []).join(", ");
    },
    async saveGroups() {
      if (this.isSaving) return;
      const token = localStorage.getItem("token");
      this.isSaving = true;
      this.errorMessage = "";
      const updatedGroups = this.parseTags(this.newGroups);
      try {
        const { data } = await api.put(
          "/profile",
          { groups: updatedGroups },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        this.assertSuccess(data);
        this.user.groups = updatedGroups;
        this.isEditingGroups = false;
        this.showSnackbar("Groups saved", "success");
      } catch (error) {
        this.saveFailed(error, "Error updating groups:");
      } finally {
        this.isSaving = false;
      }
    },
  },
  created() {
    this.fetchUserProfile();
  },
};
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  width: 100%;
  padding: var(--ss-space-10) var(--ss-space-4) var(--ss-space-16);
  background:
    radial-gradient(720px 360px at 12% -80px, rgba(52, 211, 153, 0.14), transparent 65%),
    radial-gradient(640px 320px at 92% 0, rgba(214, 178, 94, 0.08), transparent 60%),
    var(--ss-bg);
  color: var(--ss-text);
  font-family: var(--ss-font-family);
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--ss-space-4);
  min-height: 60vh;
  color: var(--ss-text-muted);
}

.profile-error {
  max-width: 720px;
  margin: 0 auto var(--ss-space-6);
  padding: var(--ss-space-3) var(--ss-space-4);
  border: 1px solid rgba(248, 113, 113, 0.4);
  border-radius: var(--ss-radius-md);
  background: rgba(248, 113, 113, 0.12);
  color: var(--ss-error);
  text-align: center;
}

.profile-container {
  max-width: var(--ss-container-max);
  margin: 0 auto;
}

.profile-header {
  position: relative;
  margin-bottom: var(--ss-space-8);
  padding: var(--ss-space-10) var(--ss-space-6);
  overflow: hidden;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-xl);
  background:
    radial-gradient(560px 260px at 50% -120px, rgba(52, 211, 153, 0.22), transparent 65%),
    radial-gradient(420px 200px at 88% 0, rgba(214, 178, 94, 0.12), transparent 60%),
    var(--ss-surface);
  box-shadow: var(--ss-shadow-md);
  text-align: center;
}

.avatar-container {
  position: relative;
  display: inline-block;
  margin-bottom: var(--ss-space-4);
}

.avatar {
  width: 120px;
  height: 120px;
  border: 3px solid var(--ss-primary);
  border-radius: 50%;
  object-fit: cover;
  box-shadow: var(--ss-shadow-md);
  background: var(--ss-surface-variant);
}

.avatar-edit-btn {
  position: absolute;
  right: 0;
  bottom: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 1px solid var(--ss-border-strong);
  border-radius: 50%;
  background: var(--ss-bg-elevated);
  color: var(--ss-primary);
  cursor: pointer;
  box-shadow: var(--ss-shadow-sm);
  transition:
    background var(--ss-transition-fast),
    transform var(--ss-transition-fast);
}

.avatar-edit-btn:hover:not(:disabled) {
  background: var(--ss-surface-hover);
  transform: translateY(-1px);
}

.avatar-edit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-eyebrow {
  margin: 0 0 var(--ss-space-2);
  color: var(--ss-gold);
  font-size: var(--ss-font-size-xs);
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.user-name {
  margin: 0 0 var(--ss-space-1);
  color: var(--ss-text);
  font-size: var(--ss-font-size-3xl);
  font-weight: 800;
  line-height: 1.15;
  overflow-wrap: anywhere;
}

.user-email {
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-base);
  overflow-wrap: anywhere;
}

.profile-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr));
  gap: var(--ss-space-6);
}

.profile-card {
  padding: var(--ss-space-6);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-surface);
  box-shadow: var(--ss-shadow-sm);
}

.card-header {
  display: flex;
  align-items: center;
  gap: var(--ss-space-3);
  margin-bottom: var(--ss-space-5);
  padding-bottom: var(--ss-space-4);
  border-bottom: 1px solid var(--ss-border);
}

.card-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: var(--ss-surface-variant);
  color: var(--ss-primary);
}

.card-header h2 {
  margin: 0;
  color: var(--ss-text);
  font-size: var(--ss-font-size-lg);
  font-weight: 700;
}

.info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ss-space-3);
  margin-bottom: var(--ss-space-4);
}

.info-row:last-child {
  margin-bottom: 0;
}

.info-row.full {
  flex-direction: column;
  align-items: stretch;
}

.info-row label {
  min-width: 64px;
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-xs);
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.info-content {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--ss-space-2);
  min-width: 0;
}

.info-content span {
  flex: 1;
  color: var(--ss-text);
  font-weight: 500;
  overflow-wrap: anywhere;
}

.info-content input,
.info-row input,
.modal-content input {
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  padding: var(--ss-space-2) var(--ss-space-3);
  border: 1px solid var(--ss-border-strong);
  border-radius: var(--ss-radius-sm);
  background: var(--ss-bg-elevated);
  color: var(--ss-text);
  font-family: inherit;
  font-size: var(--ss-font-size-sm);
  outline: none;
  transition:
    border-color var(--ss-transition-fast),
    box-shadow var(--ss-transition-fast);
}

.info-content input:focus,
.info-row input:focus,
.modal-content input:focus {
  border-color: var(--ss-primary);
  box-shadow: var(--ss-shadow-focus);
}

.info-content input:disabled,
.info-row input:disabled,
.modal-content input:disabled {
  opacity: 0.55;
}

.edit-btn {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  gap: var(--ss-space-1);
  min-width: 36px;
  height: 36px;
  padding: 0 var(--ss-space-2);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-sm);
  background: var(--ss-surface-variant);
  color: var(--ss-mint);
  cursor: pointer;
  font-family: inherit;
  font-size: var(--ss-font-size-sm);
  font-weight: 600;
  transition:
    background var(--ss-transition-fast),
    border-color var(--ss-transition-fast);
}

.edit-btn:hover:not(:disabled) {
  border-color: var(--ss-border-strong);
  background: var(--ss-surface-hover);
}

.edit-btn:focus-visible,
.avatar-edit-btn:focus-visible,
.modal-actions button:focus-visible {
  outline: none;
  box-shadow: var(--ss-shadow-focus);
}

.edit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.edit-btn--wide {
  align-self: flex-start;
  padding: 0 var(--ss-space-4);
}

.edit-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ss-space-2);
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ss-space-2);
  margin-bottom: var(--ss-space-4);
}

.tag {
  display: inline-block;
  padding: var(--ss-space-1) var(--ss-space-3);
  border: 1px solid var(--ss-border-strong);
  border-radius: var(--ss-radius-pill);
  background: var(--ss-surface-variant);
  color: var(--ss-mint);
  font-size: var(--ss-font-size-sm);
  font-weight: 500;
  overflow-wrap: anywhere;
}

.empty {
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-sm);
  font-style: italic;
}

.modal {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--ss-space-4);
  background: rgba(3, 6, 5, 0.72);
}

.modal-content {
  box-sizing: border-box;
  width: 100%;
  max-width: 420px;
  padding: var(--ss-space-6);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-bg-elevated);
  box-shadow: var(--ss-shadow-lg);
}

.modal-content h2 {
  margin: 0 0 var(--ss-space-4);
  color: var(--ss-text);
  font-size: var(--ss-font-size-xl);
  font-weight: 700;
}

.modal-label {
  display: block;
  margin-bottom: var(--ss-space-2);
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-xs);
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.modal-content input {
  width: 100%;
  margin-bottom: var(--ss-space-5);
  padding: var(--ss-space-3);
}

.modal-actions {
  display: flex;
  gap: var(--ss-space-3);
}

.modal-actions button {
  flex: 1;
  min-height: 44px;
  border: 1px solid transparent;
  border-radius: var(--ss-radius-sm);
  cursor: pointer;
  font-family: inherit;
  font-weight: 700;
  transition: background var(--ss-transition-fast);
}

.modal-actions .save-btn {
  background: var(--ss-primary);
  color: var(--ss-text-on-primary);
}

.modal-actions .save-btn:hover:not(:disabled) {
  background: var(--ss-primary-hover);
}

.modal-actions .save-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.modal-actions .cancel {
  border-color: var(--ss-border);
  background: transparent;
  color: var(--ss-text-muted);
}

.modal-actions .cancel:hover {
  background: var(--ss-surface-hover);
}

@media (max-width: 599px) {
  .profile-page {
    padding: var(--ss-space-6) var(--ss-space-3) var(--ss-space-12);
  }

  .profile-header {
    padding: var(--ss-space-8) var(--ss-space-4);
  }

  .avatar {
    width: 96px;
    height: 96px;
  }

  .user-name {
    font-size: var(--ss-font-size-2xl);
  }

  .profile-card {
    padding: var(--ss-space-5) var(--ss-space-4);
  }

  .info-row {
    flex-wrap: wrap;
  }
}

@media (prefers-reduced-motion: reduce) {
  .avatar-edit-btn,
  .edit-btn,
  .modal-actions button {
    transition: none;
  }

  .avatar-edit-btn:hover:not(:disabled) {
    transform: none;
  }
}
</style>

