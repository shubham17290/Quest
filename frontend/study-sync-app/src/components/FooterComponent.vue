<template>
  <v-footer class="app-footer">
    <v-container class="shell-container">
      <v-row justify="center" align="center" class="footer-content">
        <!-- Footer Text -->
        <v-col cols="12" md="6" class="text-center mb-2 footer-text">
          <p>&copy; {{ currentYear }} StudySync. All rights reserved.</p>
        </v-col>
        <!-- Social Media Icons -->
        <v-col cols="12" md="6" class="text-center footer-icons">
          <a
            href="https://github.com/shubham17290"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            class="footer-icon-link"
          >
            <v-icon size="22" class="footer-icon">mdi-github</v-icon>
            <!-- GitHub Icon -->
          </a>
          <a
            href="https://shubham-maurya-seven.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Website"
            class="footer-icon-link"
          >
            <v-icon size="22" class="footer-icon">mdi-web</v-icon>
            <!-- Website Icon -->
          </a>
          <a
            href="mailto:smourya1046@gmail.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Email"
            class="footer-icon-link"
          >
            <v-icon size="22" class="footer-icon">mdi-email</v-icon>
            <!-- Email Icon -->
          </a>
          <a
            href="https://www.linkedin.com/in/shubham-maurya-99325b380"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            class="footer-icon-link"
          >
            <v-icon size="22" class="footer-icon">mdi-linkedin</v-icon>
            <!-- LinkedIn Icon -->
          </a>
        </v-col>
      </v-row>
    </v-container>
  </v-footer>
</template>

<script>
export default {
  name: "FooterComponent",
  data() {
    return {
      currentYear: new Date().getFullYear(), // Dynamically fetch the current year
    };
  },
};
</script>

<style scoped>
/* Shell styles use the Luxury Emerald tokens from src/assets/styles.css. */
.app-footer {
  padding: var(--ss-space-6) 0;
  background: var(--ss-bg-elevated);
  border-top: 1px solid var(--ss-border);
  color: var(--ss-text-muted);
}

.shell-container {
  max-width: var(--ss-container-max);
  padding-inline: var(--ss-space-6);
}

.footer-content {
  max-width: 100%;
  margin: 0 auto;
}

.footer-text p {
  margin: 0;
  font-size: var(--ss-font-size-sm);
  font-weight: var(--ss-font-weight-medium);
  color: var(--ss-text-muted);
}

.footer-icons {
  display: flex;
  justify-content: center;
  gap: var(--ss-space-3);
  flex-wrap: wrap;
}

.footer-icon-link {
  display: inline-flex;
  border-radius: var(--ss-radius-pill);
}

.footer-icon-link:focus-visible {
  box-shadow: var(--ss-shadow-focus);
}

.footer-icon {
  color: var(--ss-text-muted);
  background: var(--ss-surface-variant);
  border: 1px solid var(--ss-border);
  padding: var(--ss-space-3);
  border-radius: var(--ss-radius-pill);
  transition:
    background-color var(--ss-transition-base),
    color var(--ss-transition-base),
    transform var(--ss-transition-base);
}

.footer-icon:hover {
  color: var(--ss-mint);
  background: rgba(52, 211, 153, 0.14);
  transform: translateY(-2px);
}

@media (max-width: 600px) {
  .shell-container {
    padding-inline: var(--ss-space-4);
  }
}

@media (prefers-reduced-motion: reduce) {
  .footer-icon {
    transition: none;
  }

  .footer-icon:hover {
    transform: none;
  }
}
</style>
