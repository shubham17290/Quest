<template>
  <v-app>
    <a class="skip-link" href="#main-content">Skip to main content</a>
    <Navbar v-if="showNavbar" />
    <!-- Bare-layout routes (landing) render their own <main> and
         <footer>; keeping them outside v-main stops the footer from
         sitting inside the main landmark. -->
    <router-view v-if="isBareLayout" />
    <v-main v-else class="app-main">
      <div class="main-content" id="main-content" tabindex="-1">
        <router-view />
      </div>
    </v-main>
    <Footer v-if="showFooter" />
  </v-app>
</template>

<script>
import Navbar from "./components/NavbarComponent.vue";
import Footer from "./components/FooterComponent.vue";

export default {
  components: {
    Navbar,
    Footer,
  },
  computed: {
    showNavbar() {
      return !this.$route.meta.hideNavbar;
    },
    showFooter() {
      return !this.$route.meta.hideFooter;
    },
    isBareLayout() {
      return Boolean(
        this.$route.meta.hideNavbar && this.$route.meta.hideFooter,
      );
    },
  },
};
</script>

<style>
/*
 * Global shell styles. Design tokens live in src/assets/styles.css
 * (Poppins is loaded once via src/plugins/webfontloader.js).
 */

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body {
  height: 100%;
  margin: 0;
  padding: 0;
  overflow-x: hidden;
  overflow-y: auto;
  font-family: var(--app-font-family) !important;
}

#app,
.v-application,
.v-application * {
  font-family: var(--app-font-family) !important;
}

code,
pre,
kbd,
samp {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas,
    "Liberation Mono", "Courier New", monospace !important;
}

/*
 * Vuetify's layout system offsets .v-main below the fixed app bar
 * (and beside any permanent drawer). Do not zero its padding here,
 * or page content slides underneath the navigation.
 */

/* Programmatic focus target for route changes / skip link: the whole
   page container should not draw a focus box. */
.main-content:focus {
  outline: none;
}

.main-content {
  padding: 0;
  background: var(--ss-bg);
  min-height: calc(100vh - 72px);
  width: 100%;
  overflow-x: clip;
}

::-webkit-scrollbar {
  width: 12px;
}

::-webkit-scrollbar-track {
  background: var(--ss-surface-variant);
  border-radius: var(--ss-radius-md);
}

::-webkit-scrollbar-thumb {
  background: linear-gradient(
    135deg,
    var(--ss-primary-strong) 0%,
    var(--ss-primary) 100%
  );
  border-radius: var(--ss-radius-md);
  border: 2px solid var(--ss-bg);
}

::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(
    135deg,
    var(--ss-primary) 0%,
    var(--ss-gold) 100%
  );
}

.v-card {
  border-radius: var(--ss-radius-xl) !important;
  overflow: hidden;
}

.v-btn {
  border-radius: var(--ss-radius-md) !important;
  text-transform: none !important;
  font-weight: var(--ss-font-weight-semibold) !important;
  letter-spacing: 0.5px !important;
}

.v-text-field .v-field,
.v-textarea .v-field,
.v-select .v-field {
  border-radius: var(--ss-radius-md) !important;
}

.v-dialog > .v-overlay__content > .v-card {
  border-radius: var(--ss-radius-xl) !important;
  box-shadow: var(--ss-shadow-lg) !important;
}

.v-snackbar {
  border-radius: var(--ss-radius-md) !important;
}

.v-chip {
  border-radius: var(--ss-radius-sm) !important;
  font-weight: var(--ss-font-weight-medium) !important;
}

.v-container {
  max-width: var(--ss-container-max) !important;
}

@media (max-width: 1264px) {
  .v-container {
    max-width: 100% !important;
    padding: var(--ss-space-3) !important;
  }
}
</style>
