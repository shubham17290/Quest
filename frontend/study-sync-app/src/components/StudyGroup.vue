<template>
  <div>
    <h2>Groups</h2>
    <form @submit.prevent="createGroup">
      <input v-model="course" placeholder="Course" aria-label="Course" />
      <button type="submit">Create Group</button>
    </form>

    <div v-for="group in groups" :key="group._id" class="group">
      <p><strong>Course:</strong> {{ group.course }}</p>

      <button @click="showAddSession(group._id)">Add Session</button>

      <div v-if="group._id === activeGroupId">
        <form @submit.prevent="addSession(group._id)">
          <input
            v-model="sessionDate"
            type="datetime-local"
            placeholder="Date & Time"
            aria-label="Session date and time"
          />
          <select v-model="sessionMood" aria-label="Session mood">
            <option value="study">Study</option>
            <option value="happy">Happy</option>
            <option value="calm">Calm</option>
            <option value="focus">Focus</option>
          </select>
          <button type="submit">Add Study Session</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from "vuex";

export default {
  data() {
    return {
      course: "",
      sessionDate: "",
      sessionMood: "study",
      activeGroupId: null,
    };
  },
  computed: {
    ...mapState(["groups"]),
  },
  methods: {
    ...mapActions(["fetchGroups", "createStudySession"]),

    // Named differently from the Vuex action: a same-named method here
    // shadows mapActions and recurses into itself.
    async createGroup() {
      const course = this.course.trim();
      if (!course) return;
      try {
        await this.$store.dispatch("createGroup", { course });
        this.course = "";
      } catch (error) {
        console.error("Error creating group:", error);
      }
    },

    showAddSession(groupId) {
      this.activeGroupId = this.activeGroupId === groupId ? null : groupId;
    },

    async addSession(groupId) {
      try {
        await this.createStudySession({
          groupId,
          date: this.sessionDate,
          mood: this.sessionMood,
        });
        this.sessionDate = "";
        this.sessionMood = "study";
        this.activeGroupId = null;
      } catch (error) {
        console.error("Error adding session:", error);
      }
    },
  },
  created() {
    this.fetchGroups().catch((error) =>
      console.error("Error fetching groups:", error),
    );
  },
};
</script>

<style scoped>
.group {
  margin-bottom: 20px;
  padding: 10px;
  border: 1px solid #ddd;
}
</style>
