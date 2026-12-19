<template>
  <main class="auth-page">
    <section class="auth-card" aria-label="Register">
      <div class="auth-brand">
        <span class="auth-logo" aria-hidden="true">
          <v-icon size="28">mdi-school</v-icon>
        </span>
        <p class="auth-eyebrow">Get started</p>
        <h1 class="auth-title">Register</h1>
        <p class="auth-subtitle">Create your StudySync account to plan, track and learn.</p>
      </div>
      <v-form class="auth-form" @submit.prevent="submitRegister">
        <v-text-field
          label="Name"
          v-model="name"
          autocomplete="name"
          prepend-inner-icon="mdi-account-outline"
          variant="outlined"
          density="comfortable"
          required
        />
        <v-text-field
          label="Email"
          v-model="email"
          type="email"
          autocomplete="email"
          prepend-inner-icon="mdi-email-outline"
          variant="outlined"
          density="comfortable"
          required
        />
        <v-text-field
          label="Password"
          v-model="password"
          :type="showPassword ? 'text' : 'password'"
          autocomplete="new-password"
          prepend-inner-icon="mdi-lock-outline"
          variant="outlined"
          density="comfortable"
          required
          :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
          @click:append-inner="togglePasswordVisibility"
        />
        <v-text-field
          label="Confirm Password"
          v-model="confirmPassword"
          :type="showConfirmPassword ? 'text' : 'password'"
          autocomplete="new-password"
          prepend-inner-icon="mdi-lock-check-outline"
          variant="outlined"
          density="comfortable"
          required
          :append-inner-icon="showConfirmPassword ? 'mdi-eye-off' : 'mdi-eye'"
          @click:append-inner="toggleConfirmPasswordVisibility"
        />
        <v-btn
          color="primary"
          class="auth-submit"
          block
          type="submit"
          :loading="isLoading"
          :disabled="isLoading"
        >
          <template v-if="!isLoading">Register</template>
          <template v-else>
            <v-progress-circular
              indeterminate
              size="20"
              class="mr-2"
            />
            Loading...
          </template>
        </v-btn>
        <p v-if="errorMessage" class="auth-alert auth-alert--error" role="alert">
          <v-icon size="18">mdi-alert-circle-outline</v-icon>
          <span>{{ errorMessage }}</span>
        </p>
      </v-form>
      <p class="auth-switch">
        Already have an account?
        <router-link class="auth-link" to="/login">Login</router-link>
      </p>
    </section>
  </main>
</template>

<script>
import { mapActions } from "vuex";
import { warmUpBackend } from "../api";

export default {
  data() {
    return {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      showPassword: false, // State for password visibility toggle
      showConfirmPassword: false, // State for confirm password visibility toggle
      isLoading: false, // Loading state for register button
      errorMessage: null,
    };
  },
  mounted() {
    warmUpBackend();
  },
  methods: {
    ...mapActions(["register"]),
    togglePasswordVisibility() {
      this.showPassword = !this.showPassword;
    },
    toggleConfirmPasswordVisibility() {
      this.showConfirmPassword = !this.showConfirmPassword;
    },
    async submitRegister() {
      if (!this.name || !this.email || !this.password || !this.confirmPassword) {
        this.errorMessage = "Please fill in all required fields.";
        return;
      }
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(this.email)) {
        this.errorMessage = "Please enter a valid email address.";
        return;
      }
      if (this.password.length < 8) {
        this.errorMessage = "Password must be at least 8 characters.";
        return;
      }
      if (this.password !== this.confirmPassword) {
        this.errorMessage = "Passwords do not match.";
        return;
      }
      this.isLoading = true; // Set loading state
      this.errorMessage = null; // Clear previous error
      try {
        // Send registration request (does not log the user in)
        await this.register({
          name: this.name,
          email: this.email,
          password: this.password,
        });

        // After successful registration, navigate to the login page
        this.$router.push("/login");
      } catch (error) {
        // Handle error: Display the message from the backend
        const status = error?.response?.status;
        const serverMessage = error?.response?.data?.message;
        if (status === 409) {
          this.errorMessage = serverMessage || "An account with this email already exists.";
        } else if (status === 429) {
          this.errorMessage = serverMessage || "Too many requests. Please try again later.";
        } else if (error.code === "ECONNABORTED") {
          this.errorMessage =
            "Server is taking too long to respond. Please wait a few seconds and try again.";
        } else if (error?.request && !error?.response) {
          this.errorMessage = "Network error. Please check your connection and try again.";
        } else {
          this.errorMessage = serverMessage || "Registration failed. Please try again.";
        }
        console.error("Registration failed");
      } finally {
        this.isLoading = false; // Reset loading state
      }
    },
  },
};
</script>

<style scoped>
.auth-page {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 64px);
  padding: var(--ss-space-8) var(--ss-space-4);
  background:
    radial-gradient(circle at 15% 0%, rgba(52, 211, 153, 0.14), transparent 45%),
    radial-gradient(circle at 90% 100%, rgba(214, 178, 94, 0.1), transparent 45%),
    var(--ss-bg);
  font-family: var(--ss-font-family);
}

.auth-card {
  width: 100%;
  max-width: 440px;
  padding: var(--ss-space-8) var(--ss-space-6);
  border: 1px solid var(--ss-border-strong);
  border-radius: var(--ss-radius-xl);
  background: var(--ss-surface);
  box-shadow: var(--ss-shadow-lg);
}

.auth-brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ss-space-2);
  margin-bottom: var(--ss-space-6);
  text-align: center;
}

.auth-logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border: 1px solid var(--ss-border-strong);
  border-radius: 50%;
  background: rgba(52, 211, 153, 0.14);
  color: var(--ss-primary);
  box-shadow: 0 0 28px rgba(52, 211, 153, 0.22);
}

.auth-eyebrow {
  margin: 0;
  color: var(--ss-gold);
  font-size: var(--ss-font-size-xs);
  font-weight: var(--ss-font-weight-bold);
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.auth-title {
  margin: 0;
  color: var(--ss-text);
  font-size: var(--ss-font-size-3xl);
  font-weight: var(--ss-font-weight-extrabold);
  line-height: 1.15;
}

.auth-subtitle {
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: 1.55;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: var(--ss-space-1);
}

.auth-submit {
  min-height: 50px;
  margin-top: var(--ss-space-3);
  border-radius: var(--ss-radius-pill);
  font-family: var(--ss-font-family);
  font-size: var(--ss-font-size-base);
  font-weight: var(--ss-font-weight-bold);
  letter-spacing: 0.02em;
  text-transform: none;
}

.auth-submit :deep(.v-btn__content) {
  color: var(--ss-text-on-primary);
}

.auth-link-row {
  margin: var(--ss-space-2) 0 0;
  text-align: right;
}

.auth-link {
  color: var(--ss-primary);
  font-size: var(--ss-font-size-sm);
  font-weight: var(--ss-font-weight-semibold);
  text-decoration: none;
  cursor: pointer;
}

.auth-link:hover {
  color: var(--ss-mint);
  text-decoration: underline;
}

.auth-link:focus-visible {
  outline: none;
  box-shadow: var(--ss-shadow-focus);
  border-radius: var(--ss-radius-sm);
}

.auth-switch {
  margin: var(--ss-space-5) 0 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  text-align: center;
}

.auth-alert {
  display: flex;
  align-items: flex-start;
  gap: var(--ss-space-2);
  margin: var(--ss-space-4) 0 0;
  padding: var(--ss-space-3) var(--ss-space-4);
  border-radius: var(--ss-radius-md);
  font-size: var(--ss-font-size-sm);
  line-height: 1.5;
}

.auth-alert--error {
  border: 1px solid rgba(248, 113, 113, 0.4);
  background: rgba(248, 113, 113, 0.12);
  color: var(--ss-error);
}

.auth-alert--success {
  border: 1px solid var(--ss-border-strong);
  background: rgba(52, 211, 153, 0.12);
  color: var(--ss-mint);
}

@media (max-width: 480px) {
  .auth-page {
    padding: var(--ss-space-5) var(--ss-space-3);
  }

  .auth-card {
    padding: var(--ss-space-6) var(--ss-space-4);
  }

  .auth-title {
    font-size: var(--ss-font-size-2xl);
  }
}
</style>
