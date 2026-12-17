<template>
  <main class="not-found">
    <section class="content">
      <span class="not-found-icon" aria-hidden="true">
        <v-icon size="30">mdi-compass-off-outline</v-icon>
      </span>
      <p class="error-eyebrow">StudySync</p>
      <h1 class="error-code">404</h1>
      <h2>Oops! The page you're looking for doesn't exist.</h2>
      <p class="error-text">
        It seems the page you are trying to access is not available or you have
        typed the wrong URL.
      </p>
      <router-link to="/" class="go-home-button">Back to home</router-link>
    </section>
  </main>
</template>

<script>
export default {
  name: "NotFound",
};
</script>

<style scoped>
.not-found {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 64px);
  padding: var(--ss-space-8) var(--ss-space-4);
  background:
    radial-gradient(circle at 50% 0%, rgba(52, 211, 153, 0.14), transparent 55%),
    var(--ss-bg);
  font-family: var(--ss-font-family);
  text-align: center;
}

.content {
  width: 100%;
  max-width: 520px;
  padding: var(--ss-space-10) var(--ss-space-6);
  border: 1px solid var(--ss-border-strong);
  border-radius: var(--ss-radius-xl);
  background: var(--ss-surface);
  box-shadow: var(--ss-shadow-lg);
}

.not-found-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  margin-bottom: var(--ss-space-4);
  border: 1px solid var(--ss-border-strong);
  border-radius: 50%;
  background: rgba(52, 211, 153, 0.14);
  color: var(--ss-primary);
}

.error-eyebrow {
  margin: 0;
  color: var(--ss-gold);
  font-size: var(--ss-font-size-xs);
  font-weight: var(--ss-font-weight-bold);
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.error-code {
  margin: var(--ss-space-2) 0 0;
  color: var(--ss-primary);
  font-size: 5rem;
  font-weight: var(--ss-font-weight-extrabold);
  line-height: 1;
}

.content h2 {
  margin: var(--ss-space-4) 0 0;
  color: var(--ss-text);
  font-size: var(--ss-font-size-2xl);
  line-height: 1.3;
}

.error-text {
  margin: var(--ss-space-3) 0 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-base);
  line-height: 1.6;
}

.go-home-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 50px;
  margin-top: var(--ss-space-6);
  padding: var(--ss-space-3) var(--ss-space-8);
  border-radius: var(--ss-radius-pill);
  background: var(--ss-primary);
  color: var(--ss-text-on-primary);
  font-size: var(--ss-font-size-base);
  font-weight: var(--ss-font-weight-bold);
  text-decoration: none;
  transition:
    background-color var(--ss-transition-base),
    transform var(--ss-transition-fast);
}

.go-home-button:hover {
  background: var(--ss-primary-hover);
  transform: translateY(-2px);
}

.go-home-button:focus-visible {
  outline: none;
  box-shadow: var(--ss-shadow-focus);
}

@media (max-width: 480px) {
  .content {
    padding: var(--ss-space-8) var(--ss-space-4);
  }

  .error-code {
    font-size: 3.8rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .go-home-button {
    transition: none;
  }

  .go-home-button:hover {
    transform: none;
  }
}
</style>
