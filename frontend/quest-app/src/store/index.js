import { createStore } from "vuex";
import api from "../api";

// A response counts as failed only when the API explicitly says so
// (success === false). A missing `success` flag with a valid payload is
// fine; a null/empty payload must never crash callers.
function throwIfExplicitFailure(data, fallbackMessage) {
  if (data && data.success === false) {
    const error = new Error(data.message || fallbackMessage);
    // Lets form catch blocks surface the server's message without
    // leaking raw axios/network error text to the user.
    error.fromServerPayload = true;
    throw error;
  }
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

export default createStore({
  state: {
    user: null,
    profiles: [],
    groups: [],
    token: localStorage.getItem("token") || null,
  },
  mutations: {
    SET_USER(state, user) {
      state.user = user;
    },
    SET_PROFILES(state, profiles) {
      state.profiles = profiles;
    },
    SET_GROUPS(state, groups) {
      state.groups = groups;
    },
    SET_TOKEN(state, token) {
      state.token = token;
      if (token) {
        localStorage.setItem("token", token);
      } else {
        localStorage.removeItem("token");
      }
    },
    CLEAR_SESSION(state) {
      state.user = null;
      state.token = null;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    },
  },
  actions: {
    /* eslint-disable-next-line no-unused-vars */
    async register({ commit }, userData) {
      const { name, email, password } = userData;
      const response = await api.post("/auth/register", {
        name,
        email,
        password,
      });
      throwIfExplicitFailure(response.data, "Registration failed");
      return response.data ?? null;
    },
    async login({ commit }, credentials) {
      const response = await api.post("/auth/login", credentials);
      throwIfExplicitFailure(response.data, "Login failed");
      const token = response.data?.token;
      if (!token) {
        const error = new Error("Login failed. Please try again.");
        error.fromServerPayload = true;
        throw error;
      }
      commit("SET_TOKEN", token);
    },
    async fetchUserProfile({ commit }) {
      const response = await api.get("/profile");
      const data = response.data;
      throwIfExplicitFailure(data, "Could not load your profile");
      commit(
        "SET_USER",
        data?.user ?? (data && typeof data === "object" ? data : null),
      );
    },
    async searchProfiles({ commit }, query) {
      if (!query || !String(query).trim()) {
        commit("SET_PROFILES", []);
        return;
      }
      const response = await api.get(
        `/search?q=${encodeURIComponent(String(query).trim())}`,
      );
      const data = response.data;
      throwIfExplicitFailure(data, "Search failed");
      commit(
        "SET_PROFILES",
        Array.isArray(data?.profiles) ? data.profiles : asArray(data),
      );
    },
    async fetchGroups({ commit }) {
      const response = await api.get("/groups");
      const data = response.data;
      throwIfExplicitFailure(data, "Could not load groups");
      commit(
        "SET_GROUPS",
        Array.isArray(data?.groups) ? data.groups : asArray(data),
      );
    },
    async createGroup({ dispatch }, groupData) {
      const response = await api.post("/groups", groupData);
      throwIfExplicitFailure(response.data, "Could not create group");
      // The group exists now; a failed refresh must not be reported as a
      // failed create (that invites duplicate submissions on retry).
      try {
        await dispatch("fetchGroups");
        return { created: true, refreshFailed: false, data: response.data ?? null };
      } catch (error) {
        console.warn("Group created, but refreshing the group list failed", error);
        return { created: true, refreshFailed: true, data: response.data ?? null };
      }
    },
    async createStudySession({ dispatch }, { groupId, date, mood }) {
      const response = await api.post(`/groups/${groupId}/sessions`, {
        date,
        mood,
      });
      throwIfExplicitFailure(response.data, "Could not create study session");
      try {
        await dispatch("fetchGroups");
        return { created: true, refreshFailed: false, data: response.data ?? null };
      } catch (error) {
        console.warn(
          "Study session created, but refreshing the group list failed",
          error,
        );
        return { created: true, refreshFailed: true, data: response.data ?? null };
      }
    },
    async logout({ commit }) {
      commit("CLEAR_SESSION");
    },
  },
  getters: {
    isAuthenticated: (state) => !!state.token,
  },
});
