<template>
  <main class="auth-page">
    <section class="auth-card" aria-label="Forgot password">
      <div class="auth-brand">
        <span class="auth-logo" aria-hidden="true">
          <v-icon size="28">mdi-school</v-icon>
        </span>
        <p class="auth-eyebrow">Account recovery</p>
        <h1 class="auth-title">Forgot Password</h1>
        <p class="auth-subtitle">Verify your email, then choose a new password.</p>
      </div>
      <v-form class="auth-form" @submit.prevent>
        <v-text-field
          label="Email"
          v-model="email"
          type="email"
          autocomplete="email"
          prepend-inner-icon="mdi-email-outline"
          variant="outlined"
          density="comfortable"
          required
          @keydown.enter="verifyEmail"
        />
        <v-btn
          v-if="!emailVerified"
          color="primary"
          class="auth-submit"
          block
          @click="verifyEmail"
        >
          Verify Email
        </v-btn>
        <template v-if="emailVerified">
          <p class="auth-alert auth-alert--success" role="status">
            <v-icon size="18">mdi-check-circle-outline</v-icon>
            <span>Email verified. Set your new password below.</span>
          </p>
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
            @keydown.enter="handleForgotPassword"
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
            @keydown.enter="handleForgotPassword"
          />
          <v-btn
            color="primary"
            class="auth-submit"
            block
            @click="handleForgotPassword"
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

export default {
  data() {
    return {
      email: "",
      newPassword: "",
      confirmPassword: "",
      showPassword: false,
      emailVerified: false,
      errorMessage: null,
      successMessage: null,
    };
  },
  methods: {
    togglePasswordVisibility() {
      this.showPassword = !this.showPassword;
    },
    async verifyEmail() {
      try {
        const response = await axios.post(
          "https://studysync-backend-api.vercel.app/api/auth/verify-email",
          { email: this.email },
        );

        if (response.data.exists) {
          this.emailVerified = true;
          this.errorMessage = null;
        } else {
          this.errorMessage = "Email not found. Please check and try again.";
          this.emailVerified = false;
        }
      } catch (error) {
        console.error("Error verifying email:", error);
        this.errorMessage = "An error occurred. Please try again.";
      }
    },
    async handleForgotPassword() {
      if (this.newPassword !== this.confirmPassword) {
        this.errorMessage = "Passwords do not match!";
        return;
      }

      try {
        await axios.post(
          "https://studysync-backend-api.vercel.app/api/auth/reset-password",
          { email: this.email, newPassword: this.newPassword },
        );

        this.successMessage =
          "Password reset successfully. Redirecting to login...";
        this.errorMessage = null;

        // Delay before redirecting to login
        setTimeout(() => {
          this.$router.push("/login");
        }, 2000); // 2-second delay for user to read the success message
      } catch (error) {
        console.error("Error resetting password:", error);
        this.errorMessage = "Failed to reset password. Please try again.";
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
