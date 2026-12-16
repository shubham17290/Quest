<template>
  <!-- Top application bar -->
  <v-app-bar :height="72" flat class="modern-navbar">
    <v-container class="shell-container">
      <div class="navbar-row">
        <!-- Branding -->
        <v-btn
          variant="text"
          class="brand"
          aria-label="StudySync — go to landing page"
          @click="goToLanding"
        >
          <span class="brand-mark" aria-hidden="true">
            <v-icon size="22">mdi-school</v-icon>
          </span>
          <span class="brand-name">StudySync</span>
        </v-btn>

        <!-- Desktop navigation (lg and up; drawer below that) -->
        <nav class="desktop-nav d-none d-lg-flex" aria-label="Primary">
          <v-btn
            variant="text"
            to="/home"
            class="nav-btn"
            :class="{ 'active-link': $route.path === '/home' }"
            :aria-current="$route.path === '/home' ? 'page' : undefined"
          >
            <v-icon class="nav-icon">mdi-home</v-icon> Home
          </v-btn>

          <v-menu open-on-hover>
            <template v-slot:activator="{ props }">
              <v-btn
                variant="text"
                class="nav-btn"
                :class="{ 'active-link': isToolsRoute }"
                v-bind="props"
              >
                <v-icon class="nav-icon">mdi-tools</v-icon> Tools
                <v-icon size="18">mdi-chevron-down</v-icon>
              </v-btn>
            </template>
            <v-list class="tools-menu" nav density="comfortable">
              <v-list-item
                to="/materials"
                prepend-icon="mdi-book-open-variant"
                title="Study Materials"
                :active="$route.path === '/materials'"
                rounded="lg"
              />
              <v-list-item
                to="/quizzes"
                prepend-icon="mdi-file-question"
                title="Quizzes"
                :active="$route.path === '/quizzes'"
                rounded="lg"
              />
              <v-list-item
                to="/progress"
                prepend-icon="mdi-chart-line"
                title="Progress Tracker"
                :active="$route.path === '/progress'"
                rounded="lg"
              />
              <v-list-item
                to="/goals"
                prepend-icon="mdi-target"
                title="Goals"
                :active="$route.path === '/goals'"
                rounded="lg"
              />
              <v-list-item
                to="/planner"
                prepend-icon="mdi-calendar"
                title="Study Planner"
                :active="$route.path === '/planner'"
                rounded="lg"
              />
            </v-list>
          </v-menu>

          <v-btn
            variant="text"
            to="/resources"
            class="nav-btn"
            :class="{ 'active-link': $route.path === '/resources' }"
            :aria-current="$route.path === '/resources' ? 'page' : undefined"
          >
            <v-icon class="nav-icon">mdi-link-variant</v-icon> Resources
          </v-btn>

          <v-btn
            variant="text"
            to="/profile"
            class="nav-btn"
            :class="{ 'active-link': $route.path === '/profile' }"
            :aria-current="$route.path === '/profile' ? 'page' : undefined"
          >
            <v-icon class="nav-icon">mdi-account</v-icon> Profile
          </v-btn>

          <span class="nav-divider" aria-hidden="true" />

          <v-btn
            variant="text"
            to="/register"
            class="nav-btn"
            :class="{ 'active-link': $route.path === '/register' }"
            :aria-current="$route.path === '/register' ? 'page' : undefined"
          >
            <v-icon class="nav-icon">mdi-account-plus</v-icon> Register
          </v-btn>
          <v-btn
            v-if="!isAuthenticated"
            variant="flat"
            color="primary"
            to="/login"
            class="nav-btn login-btn"
            :aria-current="$route.path === '/login' ? 'page' : undefined"
          >
            <v-icon class="nav-icon">mdi-login</v-icon> Login
          </v-btn>
          <v-btn
            v-if="isAuthenticated"
            variant="text"
            class="nav-btn logout-btn"
            @click="logout"
          >
            <v-icon class="nav-icon">mdi-logout</v-icon> Logout
          </v-btn>
        </nav>

        <!-- Mobile / tablet menu toggle -->
        <v-app-bar-nav-icon
          class="mobile-menu-icon d-lg-none"
          aria-label="Open navigation menu"
          :aria-expanded="drawer"
          @click="drawer = !drawer"
        />
      </div>
    </v-container>
  </v-app-bar>

  <!-- Navigation drawer (below lg) -->
  <v-navigation-drawer
    v-model="drawer"
    temporary
    location="left"
    :width="320"
    class="app-drawer"
    aria-label="Primary navigation"
  >
    <div class="drawer-header">
      <span class="brand-mark" aria-hidden="true">
        <v-icon size="22">mdi-school</v-icon>
      </span>
      <span class="brand-name">StudySync</span>
      <v-spacer />
      <v-btn
        icon="mdi-close"
        variant="text"
        size="small"
        aria-label="Close navigation menu"
        @click="closeDrawer"
      />
    </div>

    <v-list nav density="comfortable" class="drawer-list">
      <v-list-item
        to="/home"
        prepend-icon="mdi-home"
        title="Home"
        :active="$route.path === '/home'"
        rounded="lg"
        class="drawer-item"
        @click="closeDrawer"
      />

      <v-list-subheader class="drawer-subheader">Study Tools</v-list-subheader>
      <v-list-item
        to="/materials"
        prepend-icon="mdi-book-open-variant"
        title="Study Materials"
        :active="$route.path === '/materials'"
        rounded="lg"
        class="drawer-item"
        @click="closeDrawer"
      />
      <v-list-item
        to="/quizzes"
        prepend-icon="mdi-file-question"
        title="Quizzes"
        :active="$route.path === '/quizzes'"
        rounded="lg"
        class="drawer-item"
        @click="closeDrawer"
      />
      <v-list-item
        to="/progress"
        prepend-icon="mdi-chart-line"
        title="Progress Tracker"
        :active="$route.path === '/progress'"
        rounded="lg"
        class="drawer-item"
        @click="closeDrawer"
      />
      <v-list-item
        to="/goals"
        prepend-icon="mdi-target"
        title="Goals"
        :active="$route.path === '/goals'"
        rounded="lg"
        class="drawer-item"
        @click="closeDrawer"
      />
      <v-list-item
        to="/planner"
        prepend-icon="mdi-calendar"
        title="Study Planner"
        :active="$route.path === '/planner'"
        rounded="lg"
        class="drawer-item"
        @click="closeDrawer"
      />

      <v-list-subheader class="drawer-subheader">Explore</v-list-subheader>
      <v-list-item
        to="/resources"
        prepend-icon="mdi-link-variant"
        title="Resources"
        :active="$route.path === '/resources'"
        rounded="lg"
        class="drawer-item"
        @click="closeDrawer"
      />
      <v-list-item
        to="/profile"
        prepend-icon="mdi-account"
        title="Profile"
        :active="$route.path === '/profile'"
        rounded="lg"
        class="drawer-item"
        @click="closeDrawer"
      />

      <v-divider class="drawer-divider" />
      <v-list-item
        to="/register"
        prepend-icon="mdi-account-plus"
        title="Register"
        :active="$route.path === '/register'"
        rounded="lg"
        class="drawer-item"
        @click="closeDrawer"
      />
      <v-list-item
        v-if="!isAuthenticated"
        to="/login"
        prepend-icon="mdi-login"
        title="Login"
        :active="$route.path === '/login'"
        rounded="lg"
        class="drawer-item"
        @click="closeDrawer"
      />
      <v-list-item
        v-if="isAuthenticated"
        prepend-icon="mdi-logout"
        title="Logout"
        rounded="lg"
        class="drawer-item drawer-logout-item"
        @click="logoutAndCloseDrawer"
      />
    </v-list>
  </v-navigation-drawer>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
import axios from "axios"; // Assuming Axios is used for HTTP requests

export default {
  data() {
    return {
      drawer: false, // For controlling the mobile menu drawer
      tokenCheckInterval: null, // For managing the periodic validation interval
    };
  },
  computed: {
    ...mapGetters(["isAuthenticated"]), // Gets authentication state from Vuex
    isToolsRoute() {
      return [
        "/materials",
        "/quizzes",
        "/progress",
        "/goals",
        "/planner",
      ].includes(this.$route.path);
    },
  },
  watch: {
    $route() {
      this.drawer = false;
    },
  },
  methods: {
    goToLanding() {
      this.$router.push("/"); // Navigate to the landing page
    },
    ...mapActions(["logout"]), // Vuex action for logging out
    closeDrawer() {
      this.drawer = false; // Close the navigation drawer
    },
    logoutAndCloseDrawer() {
      this.logout(); // Log out and update state
      this.drawer = false; // Close the drawer
    },
    async fetchUserProfile() {
      const token = localStorage.getItem("token"); // Retrieve the token
      if (!token) {
        this.forceLogout();
        return;
      }

      try {
        await axios.get(
          "https://studysync-backend-api.vercel.app/api/profile",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
      } catch (error) {
        console.error("Token validation failed:", error.message);

        // Clear token and redirect
        this.forceLogout();
      }
    },

    forceLogout() {
      // Clear the token
      localStorage.removeItem("token");

      this.logout(); // Log out to update the state

      // Check if the user is already on the login page
      if (this.$route.path !== "/login") {
        if (this.$route.path === "/home" || this.$route.path === "/profile") {
          console.log("Redirecting to login...");
          this.$router.replace("/login"); // Use Vue Router for SPA navigation
        } else {
          console.log("User is not on /home or /profile. No redirect.");
        }
      } else {
        console.log("Already on login page.");
      }
    },
  },
  created() {
    // Perform initial token validation
    this.fetchUserProfile();

    // Set up periodic validation every 5 seconds
    this.tokenCheckInterval = setInterval(this.fetchUserProfile, 5000);
  },
  beforeUnmount() {
    // Clear the interval to prevent memory leaks
    if (this.tokenCheckInterval) {
      clearInterval(this.tokenCheckInterval);
    }
  },
};
</script>

<style scoped>
/* Shell styles use the Luxury Emerald tokens from src/assets/styles.css.
   Poppins is loaded once via src/plugins/webfontloader.js. */

.modern-navbar {
  background: rgba(5, 8, 7, 0.92) !important;
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--ss-border);
  color: var(--ss-text);
}

.shell-container {
  max-width: var(--ss-container-max);
  padding-inline: var(--ss-space-6);
}

.navbar-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ss-space-4);
  min-width: 0;
}

.brand {
  padding-inline: var(--ss-space-2);
  color: var(--ss-text);
  flex-shrink: 0;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  margin-right: var(--ss-space-3);
  border-radius: var(--ss-radius-md);
  background: linear-gradient(
    135deg,
    var(--ss-primary-strong),
    var(--ss-primary)
  );
  color: var(--ss-text-on-primary);
  box-shadow: var(--ss-shadow-sm);
}

.brand-name {
  font-size: var(--ss-font-size-xl);
  font-weight: var(--ss-font-weight-extrabold);
  letter-spacing: -0.02em;
  color: var(--ss-text);
}

.desktop-nav {
  align-items: center;
  gap: var(--ss-space-1);
  min-width: 0;
}

.nav-btn {
  color: var(--ss-text-muted) !important;
  font-size: var(--ss-font-size-sm);
  font-weight: var(--ss-font-weight-medium);
  padding-inline: var(--ss-space-3);
  transition:
    background-color var(--ss-transition-base),
    color var(--ss-transition-base);
}

.nav-icon {
  margin-right: var(--ss-space-2);
  font-size: 19px;
}

.nav-btn:hover {
  background: var(--ss-surface-variant);
  color: var(--ss-text) !important;
}

.nav-btn:focus-visible,
.brand:focus-visible,
.mobile-menu-icon:focus-visible {
  box-shadow: var(--ss-shadow-focus);
}

.active-link {
  background: rgba(52, 211, 153, 0.14) !important;
  color: var(--ss-mint) !important;
}

.nav-divider {
  width: 1px;
  height: 24px;
  margin-inline: var(--ss-space-2);
  background: var(--ss-border-strong);
}

.login-btn {
  color: var(--ss-text-on-primary) !important;
  font-weight: var(--ss-font-weight-semibold);
}

.login-btn:hover {
  background: var(--ss-primary-hover) !important;
  color: var(--ss-text-on-primary) !important;
}

.logout-btn {
  color: var(--ss-error) !important;
}

.logout-btn:hover {
  background: rgba(248, 113, 113, 0.12);
  color: var(--ss-error) !important;
}

.tools-menu {
  min-width: 240px;
  padding: var(--ss-space-2);
  background: var(--ss-surface);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg);
  box-shadow: var(--ss-shadow-md);
}

.mobile-menu-icon {
  color: var(--ss-text) !important;
  flex-shrink: 0;
}

/* Drawer */
.app-drawer {
  max-width: 85vw;
  background: var(--ss-bg-elevated) !important;
  border-right: 1px solid var(--ss-border);
  color: var(--ss-text);
}

.drawer-header {
  display: flex;
  align-items: center;
  min-height: 72px;
  padding: var(--ss-space-3) var(--ss-space-4);
  border-bottom: 1px solid var(--ss-border);
}

.drawer-list {
  padding: var(--ss-space-3);
  background: transparent;
}

.drawer-subheader {
  margin-top: var(--ss-space-3);
  color: var(--ss-text-subtle);
  font-size: var(--ss-font-size-xs);
  font-weight: var(--ss-font-weight-semibold);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.drawer-item {
  min-height: 48px;
  margin-bottom: var(--ss-space-1);
  color: var(--ss-text-muted);
  transition:
    background-color var(--ss-transition-base),
    color var(--ss-transition-base);
}

.drawer-item:hover {
  background: var(--ss-surface-variant);
  color: var(--ss-text);
}

.drawer-item.v-list-item--active {
  background: rgba(52, 211, 153, 0.14);
  color: var(--ss-mint);
}

.drawer-item:focus-visible {
  box-shadow: var(--ss-shadow-focus);
}

.drawer-divider {
  margin: var(--ss-space-3) 0;
  border-color: var(--ss-border);
}

.drawer-logout-item {
  color: var(--ss-error);
}

.drawer-logout-item:hover {
  background: rgba(248, 113, 113, 0.12);
  color: var(--ss-error);
}

@media (max-width: 600px) {
  .shell-container {
    padding-inline: var(--ss-space-4);
  }

  .brand-name {
    font-size: var(--ss-font-size-lg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .nav-btn,
  .drawer-item {
    transition: none;
  }
}
</style>
