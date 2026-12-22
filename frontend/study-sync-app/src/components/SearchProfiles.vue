<template>
  <div>
    <h2>Search Profiles</h2>
    <input
      v-model="query"
      placeholder="Search by name"
      aria-label="Search profiles by name"
      @input="onInput"
    />
    <div v-for="profile in profiles" :key="profile._id">
      <p>{{ profile.name }}</p>
      <p>{{ (profile.courses || []).join(", ") }}</p>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from "vuex";

export default {
  data() {
    return { query: "" };
  },
  computed: { ...mapState(["profiles"]) },
  methods: {
    ...mapActions(["searchProfiles"]),
    onInput() {
      // Pass the query string, not the DOM event. Backend requires a
      // non-empty query, so don't search on mount / empty input.
      if (this.query.trim()) {
        this.searchProfiles(this.query.trim()).catch(() => {});
      }
    },
  },
};
</script>
