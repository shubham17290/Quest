<template>
  <div class="profile-page">
    <div v-if="isLoading" class="loading-container" role="status">
      <v-progress-circular indeterminate color="primary" size="56" />
      <p>Loading profile…</p>
    </div>

    <div v-else class="profile-container">
      <header class="profile-header">
        <div class="avatar-container">
          <img
            :src="user.avatar || defaultAvatar"
            alt="Avatar"
            class="avatar"
          />
          <button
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
            <label for="profile-name">Name</label>
            <div class="info-content">
              <input
                v-if="isEditingName"
                id="profile-name"
                v-model="newName"
                type="text"
                :disabled="isSaving"
              />
              <span v-else>{{ user.name }}</span>
              <button
                class="edit-btn"
                :aria-label="isEditingName ? 'Save name' : 'Edit name'"
                @click="isEditingName ? saveName() : editName()"
                :disabled="isSaving"
              >
                <v-icon size="16">
                  {{ isEditingName ? "mdi-check" : "mdi-pencil" }}
                </v-icon>
              </button>
            </div>
          </div>
          <div class="info-row">
            <label for="profile-mood">Mood</label>
            <div class="info-content">
              <input
                v-if="isEditingMood"
                id="profile-mood"
                v-model="newMood"
                type="text"
                :disabled="isSaving"
              />
              <span v-else>{{ user.mood || "Not set" }}</span>
              <button
                class="edit-btn"
                :aria-label="isEditingMood ? 'Save mood' : 'Edit mood'"
                @click="isEditingMood ? saveMood() : editMood()"
                :disabled="isSaving"
              >
                <v-icon size="16">
                  {{ isEditingMood ? "mdi-check" : "mdi-pencil" }}
                </v-icon>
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
              <span v-for="course in user.courses" :key="course" class="tag">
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
              v-model="newCourses"
              type="text"
              placeholder="comma separated"
              aria-label="Courses, comma separated"
              :disabled="isSaving"
            />
            <button
              class="edit-btn edit-btn--wide"
              @click="isEditingCourses ? saveCourses() : editCourses()"
              :disabled="isSaving"
            >
              <v-icon size="16">
                {{ isEditingCourses ? "mdi-check" : "mdi-pencil" }}
              </v-icon>
              {{ isEditingCourses ? "Save" : "Edit" }}
            </button>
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
                v-for="interest in user.interests"
                :key="interest"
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
              v-model="newInterests"
              type="text"
              placeholder="comma separated"
              aria-label="Interests, comma separated"
              :disabled="isSaving"
            />
            <button
              class="edit-btn edit-btn--wide"
              @click="isEditingInterests ? saveInterests() : editInterests()"
              :disabled="isSaving"
            >
              <v-icon size="16">
                {{ isEditingInterests ? "mdi-check" : "mdi-pencil" }}
              </v-icon>
              {{ isEditingInterests ? "Save" : "Edit" }}
            </button>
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
              <span v-for="time in user.availableTimes" :key="time" class="tag">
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
              v-model="newAvailableTimes"
              type="text"
              placeholder="comma separated"
              aria-label="Available times, comma separated"
              :disabled="isSaving"
            />
            <button
              class="edit-btn edit-btn--wide"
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
          </div>
        </section>
      </div>
    </div>

    <div
      v-if="isEditingAvatar"
      class="modal"
      role="dialog"
      aria-modal="true"
      aria-label="Update avatar"
      @click.self="isEditingAvatar = false"
    >
      <div class="modal-content">
        <h2>Update Avatar</h2>
        <label class="modal-label" for="avatar-url">Image URL</label>
        <input
          id="avatar-url"
          v-model="newAvatar"
          type="url"
          placeholder="Enter image URL"
          :disabled="isSaving"
        />
        <div class="modal-actions">
          <button @click="saveAvatar" :disabled="isSaving" class="save-btn">
            Save
          </button>
          <button @click="isEditingAvatar = false" class="cancel">
            Cancel
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import { mapState } from "vuex";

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
      defaultAvatar: "OIP.jpg", // Default avatar file
      isLoading: true,
      isSaving: false,
      isSavingName: false,
      isSavingAvatar: false,
      isSavingInterests: false,
    };
  },
  computed: {
    ...mapState(["token"]),
  },
  methods: {
    // Redirect to login if no token is available
    redirectToLogin() {
      this.$router.push("/login");
    },

    // Fetch user profile from the API
    async fetchUserProfile() {
      const token = this.token || localStorage.getItem("token"); // Check token in Vuex or localStorage
      if (!token) {
        this.redirectToLogin(); // If not authenticated, redirect to login
        return;
      }

      try {
        const { data } = await axios.get(
          "https://studysync-backend-api.vercel.app/api/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        this.user = data.user;
        this.isLoading = false;
      } catch (error) {
        console.error("Error fetching user profile:", error);
        this.isLoading = false;
      }
    },

    // Edit and Save Methods for Profile Data
    editName() {
      this.isEditingName = true;
      this.newName = this.user.name;
    },
    async saveName() {
      const token = localStorage.getItem("token");
      this.isSaving = true;
      try {
        await axios.put(
          "https://studysync-backend-api.vercel.app/api/profile",
          { name: this.newName },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        this.user.name = this.newName;
        this.isEditingName = false;
      } catch (error) {
        console.error("Error updating name:", error);
      } finally {
        this.isSaving = false;
      }
    },
    editAvatar() {
      this.isEditingAvatar = true;
      this.newAvatar = this.user.avatar || "";
    },
    async saveAvatar() {
      const token = localStorage.getItem("token");
      this.isSaving = true;
      try {
        await axios.put(
          "https://studysync-backend-api.vercel.app/api/profile",
          { avatar: this.newAvatar },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        this.user.avatar = this.newAvatar;
        this.isEditingAvatar = false;
      } catch (error) {
        console.error("Error updating avatar:", error);
      } finally {
        this.isSaving = false;
      }
    },
    editInterests() {
      this.isEditingInterests = true;
      this.newInterests = this.user.interests.join(", ");
    },
    async saveInterests() {
      const token = localStorage.getItem("token");
      this.isSaving = true;
      const updatedInterests = this.newInterests
        .split(",")
        .map((item) => item.trim());
      try {
        await axios.put(
          "https://studysync-backend-api.vercel.app/api/profile",
          { interests: updatedInterests },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        this.user.interests = updatedInterests;
        this.isEditingInterests = false;
      } catch (error) {
        console.error("Error updating interests:", error);
      } finally {
        this.isSaving = false;
      }
    },
    editMood() {
      this.isEditingMood = true;
      this.newMood = this.user.mood;
    },
    async saveMood() {
      const token = localStorage.getItem("token");
      this.isSaving = true;
      try {
        await axios.put(
          "https://studysync-backend-api.vercel.app/api/profile",
          { mood: this.newMood },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        this.user.mood = this.newMood;
        this.isEditingMood = false;
      } catch (error) {
        console.error("Error updating mood:", error);
      } finally {
        this.isSaving = false;
      }
    },
    editAvailableTimes() {
      this.isEditingAvailableTimes = true;
      this.newAvailableTimes = this.user.availableTimes.join(", ");
    },
    async saveAvailableTimes() {
      const token = localStorage.getItem("token");
      this.isSaving = true;
      const updatedTimes = this.newAvailableTimes
        .split(",")
        .map((item) => item.trim());
      try {
        await axios.put(
          "https://studysync-backend-api.vercel.app/api/profile",
          { availableTimes: updatedTimes },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        this.user.availableTimes = updatedTimes;
        this.isEditingAvailableTimes = false;
      } catch (error) {
        console.error("Error updating available times:", error);
      } finally {
        this.isSaving = false;
      }
    },
    editCourses() {
      this.isEditingCourses = true;
      this.newCourses = this.user.courses.join(", ");
    },
    async saveCourses() {
      const token = localStorage.getItem("token");
      this.isSaving = true;
      const updatedCourses = this.newCourses
        .split(",")
        .map((item) => item.trim());
      try {
        await axios.put(
          "https://studysync-backend-api.vercel.app/api/profile",
          { courses: updatedCourses },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        this.user.courses = updatedCourses;
        this.isEditingCourses = false;
      } catch (error) {
        console.error("Error updating courses:", error);
      } finally {
        this.isSaving = false;
      }
    },
    editGroups() {
      this.isEditingGroups = true;
      this.newGroups = this.user.groups.join(", ");
    },
    async saveGroups() {
      const token = localStorage.getItem("token");
      const updatedGroups = this.newGroups
        .split(",")
        .map((item) => item.trim());
      try {
        await axios.put(
          "https://studysync-backend-api.vercel.app/api/profile",
          { groups: updatedGroups },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        this.user.groups = updatedGroups;
        this.isEditingGroups = false;
      } catch (error) {
        console.error("Error updating groups:", error);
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
