<template>
  <main class="auth-page">
    <section class="auth-card" aria-label="Forgot password">
      <div class="auth-brand">
        <span class="auth-logo" aria-hidden="true">
          <v-icon size="28">mdi-school</v-icon>
        </span>
        <p class="auth-eyebrow">Account recovery</p>
        <h1 class="auth-title">{{ hasToken ? "Reset Password" : "Forgot Password" }}</h1>
        <p class="auth-subtitle">
          {{ hasToken
            ? "Choose a new password for your account."
            : "Enter your email and we’ll send a password reset link if an account exists." }}
        </p>
      </div>
      <v-form class="auth-form" @submit.prevent>
        <v-text-field
          v-if="!hasToken"
          label="Email"
          v-model="email"
          type="email"
          autocomplete="email"
          prepend-inner-icon="mdi-email-outline"
          variant="outlined"
          density="comfortable"
          required
          @keydown.enter="requestReset"
        />
        <v-btn
          v-if="!hasToken"
          color="primary"
          class="auth-submit"
          block
          :loading="loading"
          @click="requestReset"
        >
          Send Reset Link
        </v-btn>

        <template v-if="hasToken">
          <v-text-field
            label="New Password"
            v-model="newPassword"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="new-password"
            prepend-inner-icon="mdi-lock-outline"
            variant="outlined"
            density="comfortable"
            required
            :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
            @click:append-inner="togglePasswordVisibility"
            @keydown.enter="handleResetPassword"
          />
          <v-text-field
            label="Confirm Password"
            v-model="confirmPassword"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="new-password"
            prepend-inner-icon="mdi-lock-check-outline"
            variant="outlined"
            density="comfortable"
            required
            :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
            @click:append-inner="togglePasswordVisibility"
            @keydown.enter="handleResetPassword"
          />
          <v-btn
            color="primary"
            class="auth-submit"
            block
            :loading="loading"
            @click="handleResetPassword"
          >
            Reset Password
          </v-btn>
        </template>

        <p v-if="errorMessage" class="auth-alert auth-alert--error" role="alert">
          <v-icon size="18">mdi-alert-circle-outline</v-icon>
          <span>{{ errorMessage }}</span>
        </p>
        <p
          v-if="successMessage"
          class="auth-alert auth-alert--success"
          role="status"
        >
          <v-icon size="18">mdi-check-circle-outline</v-icon>
          <span>{{ successMessage }}</span>
        </p>
      </v-form>
      <p class="auth-switch">
        Remembered it?
        <router-link class="auth-link" to="/login">Back to login</router-link>
      </p>
    </section>
  </main>
</template>

<script>
import axios from "axios";
import { API_ENDPOINTS } from "@/config";

export default {
  data() {
    return {
      email: "",
      resetToken: "",
      newPassword: "",
      confirmPassword: "",
      showPassword: false,
      loading: false,
      errorMessage: null,
      successMessage: null,
    };
  },
  computed: {
    hasToken() {
      return Boolean(this.resetToken);
    },
  },
  mounted() {
    const tokenFromQuery = this.$route?.query?.token;
    if (typeof tokenFromQuery === "string" && tokenFromQuery) {
      this.resetToken = tokenFromQuery;
      // Remove sensitive token from the address bar/history after capture.
      this.$router.replace({ path: this.$route.path, query: {} });
    }

    // Reduce risk of leaking reset token via referrer on this page.
    let meta = document.querySelector('meta[name="referrer"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "referrer");
      document.head.appendChild(meta);
    }
    this._previousReferrerPolicy = meta.getAttribute("content");
    meta.setAttribute("content", "no-referrer");
  },
  beforeUnmount() {
    const meta = document.querySelector('meta[name="referrer"]');
    if (!meta) return;
    if (this._previousReferrerPolicy) {
      meta.setAttribute("content", this._previousReferrerPolicy);
    } else {
      meta.setAttribute("content", "strict-origin-when-cross-origin");
    }
  },
  methods: {
    togglePasswordVisibility() {
      this.showPassword = !this.showPassword;
    },
    async requestReset() {
      this.errorMessage = null;
      this.successMessage = null;
      if (!this.email) {
        this.errorMessage = "Email is required.";
        return;
      }
      this.loading = true;
      try {
        const response = await axios.post(API_ENDPOINTS.AUTH.VERIFY_EMAIL, {
          email: this.email,
        });
        this.successMessage =
          response.data?.message ||
          "If an account with that email exists, a password reset link has been sent.";
      } catch (error) {
        console.error("Error requesting password reset:", error);
        this.errorMessage =
          error.response?.data?.message ||
          "Unable to process password reset request. Please try again.";
      } finally {
        this.loading = false;
      }
    },
    async handleResetPassword() {
      this.errorMessage = null;
      this.successMessage = null;
      if (this.newPassword !== this.confirmPassword) {
        this.errorMessage = "Passwords do not match!";
        return;
      }
      if (!this.newPassword || this.newPassword.length < 8) {
        this.errorMessage = "Password must be at least 8 characters.";
        return;
      }

      this.loading = true;
      try {
        const response = await axios.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, {
          token: this.resetToken,
          newPassword: this.newPassword,
        });

        this.successMessage =
          response.data?.message ||
          "Password reset successfully. Redirecting to login...";
        setTimeout(() => {
          this.$router.push("/login");
        }, 2000);
      } catch (error) {
        console.error("Error resetting password:", error);
        this.errorMessage =
          error.response?.data?.message ||
          "Failed to reset password. Please try again.";
      } finally {
        this.loading = false;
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
