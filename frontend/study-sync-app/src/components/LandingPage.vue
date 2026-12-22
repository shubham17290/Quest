<template>
  <div class="landing-page">
    <section class="hero">
      <div class="hero-decor hero-decor-1"></div>
      <div class="hero-decor hero-decor-2"></div>
      <div class="hero-decor hero-decor-3"></div>

      <div class="hero-shell">
        <header class="hero-topbar" data-animate>
          <div class="brand-block">
            <span class="brand-dot"></span>
            <span class="brand-name">StudySync</span>
          </div>
          <button class="text-action" @click="navigateToLogin">Sign In</button>
        </header>

        <div class="hero-grid">
          <div class="hero-copy">
            <p class="hero-eyebrow" data-animate>
              Academic Performance Platform
            </p>
            <h1 class="hero-title" data-animate>
              <span class="hero-title-line"
                >Professional Study Operations for</span
              >
              <span class="typed-line">
                <span class="typed-word">{{ typedAudience }}</span>
                <span class="typed-cursor" aria-hidden="true">|</span>
              </span>
            </h1>
            <p class="hero-subtitle" data-animate>
              Plan workload, track learning velocity, and coordinate focused
              sessions across your week from one clean workspace designed for
              discipline and measurable growth.
            </p>
            <div class="hero-actions" data-animate>
              <button class="primary-btn" @click="navigateToApp">
                Go to Workspace
              </button>
              <button class="secondary-btn" @click="navigateToRegister">
                Sign Up for Free
              </button>
            </div>
            <ul class="hero-trust-line" data-animate>
              <li>No credit card required</li>
              <li>Setup in under 2 minutes</li>
              <li>Works on desktop and mobile</li>
            </ul>
          </div>

          <aside class="hero-panel" data-animate>
            <p class="panel-title">Live Platform Snapshot</p>
            <p class="panel-subtitle">
              High-volume study systems demand clear metrics.
            </p>
            <div class="hero-stat-grid">
              <article
                class="hero-stat-card"
                v-for="(stat, index) in heroStats"
                :key="stat.id"
                data-animate
                :style="getStaggerStyle(index, 90, 360)"
              >
                <strong class="count-up" :data-counter-id="stat.id">
                  {{ formatCounter(stat) }}
                </strong>
                <p>{{ stat.label }}</p>
              </article>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <section class="platform-section">
      <div class="section-shell">
        <div class="section-heading" data-animate>
          <p class="section-kicker">Platform At A Glance</p>
          <h2>Big Numbers. Clear Outcomes. No Noise.</h2>
          <p>
            From daily execution to long-term progress, these numbers show what
            consistent learners can operate at using structured workflows.
          </p>
        </div>
        <div class="platform-stats">
          <article
            class="platform-stat-card"
            v-for="(stat, index) in platformStats"
            :key="stat.id"
            data-animate
            :style="getStaggerStyle(index, 70, 350)"
          >
            <strong class="count-up" :data-counter-id="stat.id">
              {{ formatCounter(stat) }}
            </strong>
            <p>{{ stat.label }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="pillars-section">
      <div class="section-shell">
        <div class="section-heading" data-animate>
          <p class="section-kicker">Core Capabilities</p>
          <h2>Everything Required For Serious Study Cycles</h2>
          <p>
            Each module is built to support planning, execution, review, and
            retention so your momentum compounds week after week.
          </p>
        </div>
        <div class="pillars-grid">
          <article
            class="pillar-card"
            v-for="(feature, index) in featurePillars"
            :key="feature.title"
            data-animate
            :style="getStaggerStyle(index, 75, 300)"
          >
            <span class="pillar-icon" aria-hidden="true"><v-icon size="26">{{ feature.icon }}</v-icon></span>
            <h3>{{ feature.title }}</h3>
            <p class="pillar-text">{{ feature.description }}</p>
            <ul>
              <li v-for="point in feature.points" :key="point">{{ point }}</li>
            </ul>
          </article>
        </div>
      </div>
    </section>

    <section class="workflow-section">
      <div class="section-shell">
        <div class="section-heading" data-animate>
          <p class="section-kicker">Execution Workflow</p>
          <h2>A Structured Flow From Plan To Results</h2>
          <p>
            Move through a repeatable cycle that keeps your sessions aligned
            with deadlines, mastery goals, and measurable outputs.
          </p>
        </div>
        <div class="workflow-grid">
          <article
            class="workflow-card"
            v-for="(step, index) in workflowSteps"
            :key="step.step"
            data-animate
            :style="getStaggerStyle(index, 90, 380)"
          >
            <span class="workflow-step">{{ step.step }}</span>
            <h3>{{ step.title }}</h3>
            <p>{{ step.description }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="impact-section">
      <div class="section-shell">
        <div class="section-heading" data-animate>
          <p class="section-kicker">Measured Impact</p>
          <h2>Performance Indicators That Matter</h2>
          <p>
            StudySync supports better execution quality, faster review loops,
            and reliable visibility into progress at every stage.
          </p>
        </div>
        <div class="impact-grid">
          <article
            class="impact-stat-card"
            v-for="(metric, index) in impactStats"
            :key="metric.id"
            data-animate
            :style="getStaggerStyle(index, 85, 340)"
          >
            <strong class="count-up" :data-counter-id="metric.id">
              {{ formatCounter(metric) }}
            </strong>
            <p>{{ metric.label }}</p>
          </article>
        </div>
        <div class="detail-grid">
          <article
            class="detail-card"
            v-for="(detail, index) in detailHighlights"
            :key="detail.title"
            data-animate
            :style="getStaggerStyle(index, 75, 260)"
          >
            <h3>{{ detail.title }}</h3>
            <p>{{ detail.description }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="governance-section">
      <div class="section-shell">
        <div class="section-heading" data-animate>
          <p class="section-kicker">Reliability & Governance</p>
          <h2>Professional Foundation, Student-Friendly Experience</h2>
          <p>
            Operational confidence comes from secure defaults, transparent
            control, and clear ownership of your study data.
          </p>
        </div>
        <div class="governance-grid">
          <article
            class="governance-card"
            v-for="(item, index) in governanceItems"
            :key="item.title"
            data-animate
            :style="getStaggerStyle(index, 80, 320)"
          >
            <h3>{{ item.title }}</h3>
            <p>{{ item.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="cta-section">
      <div class="section-shell">
        <div class="cta-panel" data-animate>
          <p class="section-kicker">Get Started</p>
          <h2>Build Your Most Consistent Semester Yet</h2>
          <p>
            Launch your workspace, configure your goals, and begin tracking
            progress in a system designed for focus and accountability.
          </p>
          <div class="cta-actions">
            <button class="primary-btn" @click="navigateToApp">
              Create Free Account
            </button>
            <button
              class="secondary-btn cta-outline-btn"
              @click="navigateToLogin"
            >
              Sign In
            </button>
          </div>
          <p class="cta-note">
            No carousel. No clutter. Just clear workflows and measurable
            progress.
          </p>
        </div>
      </div>
    </section>

    <footer class="landing-footer" data-animate>
      <div class="section-shell landing-footer-shell">
        <div class="footer-brand">
          <div class="footer-brand-line">
            <span class="brand-dot"></span>
            <span class="footer-brand-name">StudySync</span>
          </div>
          <p>
            Professional study operations platform for planning, execution, and
            measurable learning outcomes.
          </p>
        </div>

        <div class="footer-grid">
          <div class="footer-column">
            <h3>Platform</h3>
            <button class="footer-link" @click="navigateToRegister">
              Create Account
            </button>
            <button class="footer-link" @click="navigateToLogin">
              Sign In
            </button>
            <button class="footer-link" @click="navigateToApp">
              Workspace
            </button>
            <button class="footer-link" @click="$router.push('/resources')">
              Resources
            </button>
          </div>

          <div class="footer-column">
            <h3>Tools</h3>
            <button class="footer-link" @click="$router.push('/materials')">
              Study Materials
            </button>
            <button class="footer-link" @click="$router.push('/planner')">
              Study Planner
            </button>
            <button class="footer-link" @click="$router.push('/goals')">
              Goals
            </button>
            <button class="footer-link" @click="$router.push('/progress')">
              Progress Tracker
            </button>
          </div>

          <div class="footer-column">
            <h3>Contact</h3>
            <p>Support: <a class="footer-mail" href="https://github.com/shubham17290/StudySync/issues" target="_blank" rel="noopener noreferrer">GitHub Issues</a></p>
            <p>Available across desktop and mobile.</p>
            <p>Built for focused, accountable learners.</p>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; {{ currentYear }} StudySync. All rights reserved.</p>
      </div>
    </footer>
  </div>
</template>

<script>
export default {
  data() {
    return {
      heroStats: [
        {
          id: "hero-learners",
          label: "Learners Onboarded",
          value: 128000,
          suffix: "+",
          duration: 1600,
          display: 0,
        },
        {
          id: "hero-hours",
          label: "Study Hours Planned",
          value: 8900000,
          suffix: "+",
          duration: 1800,
          display: 0,
        },
        {
          id: "hero-teams",
          label: "Courses & Cohorts",
          value: 4200,
          suffix: "+",
          duration: 1500,
          display: 0,
        },
        {
          id: "hero-retention",
          label: "Weekly Retention",
          value: 96.2,
          suffix: "%",
          decimals: 1,
          duration: 1700,
          display: 0,
        },
      ],
      platformStats: [
        {
          id: "platform-sessions",
          label: "Focused Sessions Completed",
          value: 2640000,
          suffix: "+",
          duration: 1700,
          display: 0,
        },
        {
          id: "platform-goals",
          label: "Goals Delivered On Time",
          value: 675000,
          suffix: "+",
          duration: 1500,
          display: 0,
        },
        {
          id: "platform-quizzes",
          label: "Practice Quizzes Generated",
          value: 980000,
          suffix: "+",
          duration: 1600,
          display: 0,
        },
        {
          id: "platform-reviews",
          label: "Flashcard Reviews",
          value: 12300000,
          suffix: "+",
          duration: 1800,
          display: 0,
        },
        {
          id: "platform-minutes",
          label: "Productive Minutes This Month",
          value: 54800000,
          suffix: "+",
          duration: 1900,
          display: 0,
        },
        {
          id: "platform-rating",
          label: "Average Platform Rating",
          value: 4.9,
          suffix: "/5",
          decimals: 1,
          duration: 1300,
          display: 0,
        },
      ],
      featurePillars: [
        {
          icon: "mdi-calendar-check-outline",
          title: "Intelligent Planning",
          description:
            "Build balanced weekly plans using workload-aware scheduling and priority scoring.",
          points: [
            "Deadline-aware study blocks",
            "Priority and difficulty balancing",
            "Fast weekly planning view",
          ],
        },
        {
          icon: "mdi-brain",
          title: "Retention Toolkit",
          description:
            "Turn notes into quizzes and spaced repetition sets that reinforce long-term recall.",
          points: [
            "Question generation workflows",
            "Flashcard repetition support",
            "Active recall-friendly structure",
          ],
        },
        {
          icon: "mdi-chart-line",
          title: "Progress Visibility",
          description:
            "Track completion rates, session quality, and consistency trends with clear dashboards.",
          points: [
            "Daily and weekly streak tracking",
            "Goal completion analytics",
            "Session output summaries",
          ],
        },
        {
          icon: "mdi-timer-outline",
          title: "Focus Execution",
          description:
            "Use timers, session templates, and quick task capture to run concentrated blocks.",
          points: [
            "Pomodoro-ready controls",
            "Task-to-session conversion",
            "Distraction-resistant workflow",
          ],
        },
        {
          icon: "mdi-account-group-outline",
          title: "Collaborative Momentum",
          description:
            "Coordinate with peers, share resources, and maintain accountability across study groups.",
          points: [
            "Shared progress checkpoints",
            "Resource alignment by topic",
            "Group study accountability",
          ],
        },
        {
          icon: "mdi-shield-check-outline",
          title: "Operational Reliability",
          description:
            "Run your study operations on a stable and well-organized platform with secure defaults.",
          points: [
            "Role-aware access paths",
            "Persistent history and records",
            "Clean, maintainable interface",
          ],
        },
      ],
      workflowSteps: [
        {
          step: "01",
          title: "Define Goals",
          description:
            "Set measurable outcomes for each course and map goals to weekly checkpoints.",
        },
        {
          step: "02",
          title: "Plan Sessions",
          description:
            "Create focused study blocks with realistic duration, priority, and topic context.",
        },
        {
          step: "03",
          title: "Execute Deep Work",
          description:
            "Run distraction-light sessions with timers, tasks, and active recall workflows.",
        },
        {
          step: "04",
          title: "Review Performance",
          description:
            "Inspect outcomes, close gaps, and adjust the next cycle with data-backed decisions.",
        },
      ],
      impactStats: [
        {
          id: "impact-completion",
          label: "Average Weekly Completion Increase",
          value: 37,
          suffix: "%",
          duration: 1400,
          display: 0,
        },
        {
          id: "impact-speed",
          label: "Faster Revision Cycle",
          value: 2.8,
          suffix: "x",
          decimals: 1,
          duration: 1500,
          display: 0,
        },
        {
          id: "impact-uptime",
          label: "Platform Availability",
          value: 99.95,
          suffix: "%",
          decimals: 2,
          duration: 1600,
          display: 0,
        },
        {
          id: "impact-focus",
          label: "Average Focus Sessions per User",
          value: 146,
          suffix: "/month",
          duration: 1400,
          display: 0,
        },
      ],
      detailHighlights: [
        {
          title: "Weekly Command Center",
          description:
            "A single view for goals, deadlines, priority tasks, and progress snapshots keeps execution aligned and predictable.",
        },
        {
          title: "Mastery-Oriented Review",
          description:
            "Quizzes, flashcards, and notes are connected so every revision cycle reinforces retention instead of repeating busywork.",
        },
        {
          title: "Momentum Without Burnout",
          description:
            "Structured sessions and realistic pacing help maintain consistency while reducing last-minute cramming pressure.",
        },
      ],
      governanceItems: [
        {
          title: "Privacy-Aware by Design",
          text: "Your learning data stays organized under your account with clear visibility and control over what you share.",
        },
        {
          title: "Consistent Experience",
          text: "A unified interface across desktop and mobile keeps workflows predictable for both solo and group use.",
        },
        {
          title: "Scalable Structure",
          text: "From single-course planning to full-term workloads, StudySync remains responsive and manageable as complexity grows.",
        },
      ],
      typedAudiences: [
        "Modern Learners",
        "Focused Scholars",
        "Driven Students",
        "Academic Achievers",
        "Disciplined Minds",
        "Serious Students",
        "Committed Learners",
        "Goal-Oriented Scholars",
        "Dedicated Students",
      ],
      typedAudience: "",
      currentTypedAudienceIndex: 0,
      typedCharIndex: 0,
      isDeletingTypedAudience: false,
      typingTimer: null,
      currentYear: new Date().getFullYear(),
      revealObserver: null,
      counterObserver: null,
    };
  },
  mounted() {
    this.$nextTick(() => {
      this.initializeAnimations();
      this.startTypedAudienceLoop();
    });
  },
  beforeUnmount() {
    if (this.revealObserver) {
      this.revealObserver.disconnect();
    }
    if (this.counterObserver) {
      this.counterObserver.disconnect();
    }
    if (this.typingTimer) {
      window.clearTimeout(this.typingTimer);
      this.typingTimer = null;
    }
  },
  methods: {
    navigateToApp() {
      this.$router.push("/home");
    },
    navigateToRegister() {
      this.$router.push("/register");
    },
    navigateToLogin() {
      this.$router.push("/login");
    },
    startTypedAudienceLoop() {
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (reduceMotion) {
        this.typedAudience = this.typedAudiences[0] || "";
        return;
      }

      if (this.typingTimer) {
        window.clearTimeout(this.typingTimer);
      }
      this.runTypedAudienceTick();
    },
    runTypedAudienceTick() {
      if (!this.typedAudiences.length) {
        return;
      }

      const activeAudience =
        this.typedAudiences[this.currentTypedAudienceIndex] || "";

      if (this.isDeletingTypedAudience) {
        this.typedCharIndex = Math.max(this.typedCharIndex - 1, 0);
      } else {
        this.typedCharIndex = Math.min(
          this.typedCharIndex + 1,
          activeAudience.length,
        );
      }

      this.typedAudience = activeAudience.slice(0, this.typedCharIndex);

      let delay = this.isDeletingTypedAudience ? 55 : 95;

      if (
        !this.isDeletingTypedAudience &&
        this.typedCharIndex === activeAudience.length
      ) {
        this.isDeletingTypedAudience = true;
        delay = 1300;
      } else if (this.isDeletingTypedAudience && this.typedCharIndex === 0) {
        this.isDeletingTypedAudience = false;
        this.currentTypedAudienceIndex =
          (this.currentTypedAudienceIndex + 1) % this.typedAudiences.length;
        delay = 360;
      }

      this.typingTimer = window.setTimeout(() => {
        this.runTypedAudienceTick();
      }, delay);
    },
    getStaggerStyle(index, step = 70, max = 350) {
      return { "--reveal-delay": `${Math.min(index * step, max)}ms` };
    },
    getAllCounters() {
      return [...this.heroStats, ...this.platformStats, ...this.impactStats];
    },
    findCounter(counterId) {
      return this.getAllCounters().find((counter) => counter.id === counterId);
    },
    formatCounter(counter) {
      const value = Number(counter.display || 0);
      const decimals = counter.decimals || 0;
      const fixed = value.toFixed(decimals);
      const [integerPart, decimalPart] = fixed.split(".");
      const formattedInteger = Number(integerPart).toLocaleString("en-US");
      const formattedDecimal = decimalPart ? `.${decimalPart}` : "";
      return `${counter.prefix || ""}${formattedInteger}${formattedDecimal}${counter.suffix || ""}`;
    },
    animateCounter(counter) {
      if (!counter || counter._finished || counter._animating) {
        return;
      }

      counter._animating = true;
      const duration = counter.duration || 1600;
      const targetValue = Number(counter.value);
      const startValue = 0;
      const startedAt = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - startedAt) / duration, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        counter.display =
          startValue + (targetValue - startValue) * easedProgress;

        if (progress < 1) {
          window.requestAnimationFrame(tick);
          return;
        }

        counter.display = targetValue;
        counter._animating = false;
        counter._finished = true;
      };

      window.requestAnimationFrame(tick);
    },
    initializeAnimations() {
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const revealElements = this.$el.querySelectorAll("[data-animate]");
      const counterElements = this.$el.querySelectorAll(".count-up");

      if (reduceMotion || !("IntersectionObserver" in window)) {
        revealElements.forEach((element) => element.classList.add("in-view"));
        this.getAllCounters().forEach((counter) => {
          counter.display = counter.value;
          counter._finished = true;
        });
        return;
      }

      this.revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in-view");
              this.revealObserver.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.14,
          rootMargin: "0px 0px -8% 0px",
        },
      );

      this.counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) {
              return;
            }
            const counterId = entry.target.getAttribute("data-counter-id");
            if (counterId) {
              this.animateCounter(this.findCounter(counterId));
            }
            this.counterObserver.unobserve(entry.target);
          });
        },
        {
          threshold: 0.42,
          rootMargin: "0px 0px -10% 0px",
        },
      );

      revealElements.forEach((element) => this.revealObserver.observe(element));
      counterElements.forEach((element) =>
        this.counterObserver.observe(element),
      );
    },
  },
};
</script>

<style scoped>

.landing-page {
  --landing-bg: var(--ss-bg);
  --landing-surface: var(--ss-surface);
  --landing-surface-alt: var(--ss-surface-variant);
  --landing-ink: var(--ss-text);
  --landing-muted: var(--ss-text-muted);
  --landing-line: var(--ss-border-strong);
  --landing-brand: var(--ss-primary);
  --landing-brand-dark: var(--ss-primary-strong);
  --landing-accent: var(--ss-gold);
  --landing-shadow-soft: var(--ss-shadow-md);
  --landing-shadow-strong: var(--ss-shadow-lg);
  --landing-radius-xl: 26px;
  --landing-radius-lg: 18px;
  color: var(--landing-ink);
  background: radial-gradient(
      circle at 8% 5%,
      rgba(52, 211, 153, 0.12) 0%,
      transparent 34%
    ),
    radial-gradient(
      circle at 95% 10%,
      rgba(52, 211, 153, 0.14) 0%,
      transparent 40%
    ),
    var(--landing-bg);
  overflow: clip;
}

.landing-page,
.landing-page * {
  font-family: var(--ss-font-family) !important;
}

.hero {
  position: relative;
  min-height: 100vh;
  padding: clamp(1rem, 1.5vw, 1.5rem) 0 4.5rem;
  background: linear-gradient(145deg, var(--ss-bg) 0%, var(--ss-bg-elevated) 52%, var(--ss-primary-strong) 100%);
  color: var(--ss-text);
  overflow: hidden;
}

.hero-decor {
  position: absolute;
  border-radius: 50%;
  filter: blur(8px);
  pointer-events: none;
}

.hero-decor-1 {
  width: 460px;
  height: 460px;
  top: -180px;
  right: -80px;
  background: rgba(167, 243, 208, 0.12);
  animation: orbitA 18s ease-in-out infinite;
}

.hero-decor-2 {
  width: 340px;
  height: 340px;
  left: -110px;
  bottom: -130px;
  background: rgba(52, 211, 153, 0.18);
  animation: orbitB 19s ease-in-out infinite;
}

.hero-decor-3 {
  width: 170px;
  height: 170px;
  left: 45%;
  top: 26%;
  background: rgba(167, 243, 208, 0.08);
  animation: orbitC 15s ease-in-out infinite;
}

.hero-shell,
.section-shell {
  width: min(1200px, calc(100% - 3rem));
  margin: 0 auto;
  position: relative;
  z-index: 2;
}

.hero-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: clamp(2rem, 4vw, 3.5rem);
  gap: 1rem;
}

.brand-block {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.brand-dot {
  width: 0.72rem;
  height: 0.72rem;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--ss-mint) 0%, var(--ss-primary) 100%);
  box-shadow: 0 0 16px rgba(52, 211, 153, 0.7);
}

.brand-name {
  font-family: var(--ss-font-family) !important;
  font-size: 1.1rem;
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 920px);
  justify-content: center;
  justify-items: center;
  text-align: center;
  gap: clamp(1.1rem, 2.2vw, 1.9rem);
  align-items: center;
}

.hero-copy {
  max-width: 920px;
  margin: 0 auto;
  text-align: center;
}

.hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: 1px solid rgba(167, 243, 208, 0.4);
  border-radius: 999px;
  padding: 0.45rem 1rem;
  font-size: 0.84rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 1.2rem;
  background: rgba(167, 243, 208, 0.08);
}

.hero-title {
  font-family: var(--ss-font-family) !important;
  font-size: clamp(2rem, 5vw, 4.1rem);
  line-height: 1.1;
  letter-spacing: -0.02em;
  margin-bottom: 1.15rem;
}

.hero-title-line {
  display: block;
}

.typed-line {
  margin-top: 0.2rem;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 0.14rem;
  min-height: 1.2em;
  text-align: left;
}

.typed-word {
  display: inline-block;
  white-space: nowrap;
  background: linear-gradient(135deg, var(--ss-mint) 0%, var(--ss-primary) 58%, var(--ss-mint) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.typed-cursor {
  color: var(--ss-mint);
  animation: typedCursorBlink 1s steps(1, end) infinite;
}

.hero-subtitle {
  max-width: 62ch;
  font-size: clamp(1rem, 1.4vw, 1.18rem);
  color: rgba(167, 243, 208, 0.92);
  line-height: 1.72;
  margin-bottom: 1.8rem;
  margin-left: auto;
  margin-right: auto;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem;
  justify-content: center;
  margin-bottom: 1.35rem;
}

.primary-btn,
.secondary-btn,
.text-action {
  border: none;
  border-radius: 12px;
  font-weight: 700;
  cursor: pointer;
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    background 0.25s ease,
    color 0.25s ease;
}

.primary-btn {
  background: linear-gradient(135deg, var(--ss-primary) 0%, var(--ss-primary-hover) 100%);
  color: var(--ss-text-on-primary);
  padding: 0.95rem 1.45rem;
  box-shadow: 0 10px 26px rgba(52, 211, 153, 0.36);
}

.primary-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 32px rgba(52, 211, 153, 0.42);
}

.secondary-btn {
  background: transparent;
  color: var(--ss-text);
  border: 1px solid rgba(167, 243, 208, 0.52);
  padding: 0.95rem 1.35rem;
}

.secondary-btn:hover {
  background: rgba(167, 243, 208, 0.12);
  transform: translateY(-2px);
}

.text-action {
  padding: 0.6rem 0.9rem;
  font-size: 0.95rem;
  color: var(--ss-text);
  background: transparent;
  border: 1px solid rgba(167, 243, 208, 0.35);
}

.text-action:hover {
  background: rgba(167, 243, 208, 0.09);
}

.hero-trust-line {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  list-style: none;
  padding: 0;
  justify-content: center;
  color: rgba(167, 243, 208, 0.9);
  font-size: 0.92rem;
}

.hero-trust-line li {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
}

.hero-trust-line li::before {
  content: "";
  width: 0.44rem;
  height: 0.44rem;
  border-radius: 50%;
  background: var(--ss-primary);
  flex-shrink: 0;
}

.hero-panel {
  background: rgba(52, 211, 153, 0.58);
  border: 1px solid rgba(167, 243, 208, 0.28);
  border-radius: var(--landing-radius-xl);
  padding: clamp(1.2rem, 2.2vw, 1.8rem);
  width: min(760px, 100%);
  margin: 0 auto;
  text-align: center;
  backdrop-filter: blur(8px);
  box-shadow: 0 24px 50px rgba(52, 211, 153, 0.35);
}

.panel-title {
  font-size: 1.05rem;
  font-weight: 800;
  margin-bottom: 0.35rem;
}

.panel-subtitle {
  color: rgba(167, 243, 208, 0.86);
  font-size: 0.92rem;
  margin-bottom: 1rem;
}

.hero-stat-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.8rem;
}

.hero-stat-card {
  padding: 0.95rem;
  border-radius: 14px;
  border: 1px solid rgba(167, 243, 208, 0.2);
  background: rgba(167, 243, 208, 0.07);
}

.hero-stat-card p {
  font-size: 0.83rem;
  color: rgba(167, 243, 208, 0.9);
  margin-bottom: 0.5rem;
}

.hero-stat-card strong {
  font-family: var(--ss-font-family) !important;
  font-size: clamp(1.15rem, 2.3vw, 1.9rem);
  line-height: 1.05;
  color: var(--ss-mint);
}

.platform-section,
.pillars-section,
.workflow-section,
.impact-section,
.governance-section,
.cta-section {
  padding: clamp(3.5rem, 6vw, 5.5rem) 0;
}

.section-heading {
  margin: 0 auto clamp(2rem, 3vw, 2.8rem);
  max-width: 760px;
  text-align: center;
}

.section-kicker {
  display: inline-flex;
  border-radius: 999px;
  padding: 0.38rem 0.95rem;
  margin-bottom: 0.8rem;
  background: rgba(52, 211, 153, 0.11);
  border: 1px solid rgba(52, 211, 153, 0.23);
  color: var(--landing-brand-dark);
  letter-spacing: 0.07em;
  text-transform: uppercase;
  font-size: 0.78rem;
  font-weight: 700;
}

.section-heading h2 {
  font-family: var(--ss-font-family) !important;
  font-size: clamp(1.7rem, 4vw, 2.9rem);
  line-height: 1.14;
  letter-spacing: -0.015em;
  margin-bottom: 0.8rem;
  color: var(--ss-text);
}

.section-heading p {
  color: var(--landing-muted);
  line-height: 1.7;
  font-size: 1.02rem;
}

.platform-section {
  background: var(--landing-bg);
}

.platform-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.platform-stat-card {
  background: var(--landing-surface);
  border: 1px solid var(--landing-line);
  border-radius: var(--landing-radius-lg);
  padding: 1.2rem 1rem;
  box-shadow: var(--landing-shadow-soft);
  text-align: center;
}

.platform-stat-card strong {
  font-family: var(--ss-font-family) !important;
  font-size: clamp(1.35rem, 3vw, 2.2rem);
  line-height: 1.08;
  display: block;
  margin-bottom: 0.4rem;
  color: var(--ss-primary-strong);
}

.platform-stat-card p {
  color: var(--landing-muted);
  font-size: 0.95rem;
}

.pillars-section {
  background: linear-gradient(180deg, var(--ss-surface) 0%, var(--ss-surface-variant) 100%);
}

.pillars-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.pillar-card {
  border-radius: var(--landing-radius-lg);
  border: 1px solid var(--landing-line);
  background: rgba(167, 243, 208, 0.98);
  padding: 1.35rem 1.2rem;
  box-shadow: var(--landing-shadow-soft);
}

.pillar-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  margin-bottom: 0.9rem;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-surface-variant);
  color: var(--ss-primary);
}

.pillar-card h3 {
  font-family: var(--ss-font-family) !important;
  font-size: 1.2rem;
  margin-bottom: 0.45rem;
}

.pillar-text {
  color: var(--landing-muted);
  line-height: 1.62;
  margin-bottom: 0.72rem;
  font-size: 0.95rem;
}

.pillar-card ul {
  margin: 0;
  padding-left: 1rem;
  display: grid;
  gap: 0.38rem;
  color: var(--ss-surface-hover);
  font-size: 0.9rem;
}

.workflow-section {
  background: var(--landing-surface);
}

.workflow-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.workflow-card {
  background: linear-gradient(180deg, var(--ss-text) 0%, var(--ss-surface-variant) 100%);
  border: 1px solid var(--ss-border-strong);
  border-radius: var(--landing-radius-lg);
  padding: 1.2rem 1rem;
}

.workflow-step {
  font-family: var(--ss-font-family) !important;
  display: inline-block;
  font-size: 0.84rem;
  letter-spacing: 0.08em;
  color: var(--ss-primary);
  margin-bottom: 0.55rem;
}

.workflow-card h3 {
  font-size: 1.1rem;
  margin-bottom: 0.45rem;
}

.workflow-card p {
  color: var(--landing-muted);
  line-height: 1.62;
  font-size: 0.94rem;
}

.impact-section {
  background: linear-gradient(180deg, var(--ss-surface-variant) 0%, var(--ss-surface) 100%);
}

.impact-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.impact-stat-card {
  border-radius: var(--landing-radius-lg);
  border: 1px solid var(--ss-mint);
  background: var(--ss-surface);
  padding: 1.2rem 1rem;
  text-align: center;
  box-shadow: var(--landing-shadow-soft);
}

.impact-stat-card strong {
  font-family: var(--ss-font-family) !important;
  font-size: clamp(1.35rem, 3vw, 2.1rem);
  color: var(--ss-primary-strong);
  display: block;
  margin-bottom: 0.45rem;
}

.impact-stat-card p {
  color: var(--ss-text-muted);
  font-size: 0.93rem;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.detail-card {
  border-radius: var(--landing-radius-lg);
  border: 1px solid var(--ss-border-strong);
  background: var(--ss-surface);
  padding: 1.15rem 1rem;
}

.detail-card h3 {
  font-size: 1.06rem;
  margin-bottom: 0.45rem;
}

.detail-card p {
  color: var(--landing-muted);
  line-height: 1.62;
  font-size: 0.93rem;
}

.governance-section {
  background: var(--landing-surface);
}

.governance-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.governance-card {
  border-radius: var(--landing-radius-lg);
  border: 1px solid var(--ss-border-strong);
  background: linear-gradient(180deg, var(--ss-surface) 0%, var(--ss-surface-variant) 100%);
  padding: 1.25rem 1rem;
  box-shadow: 0 12px 28px rgba(52, 211, 153, 0.08);
}

.governance-card h3 {
  font-size: 1.08rem;
  margin-bottom: 0.45rem;
}

.governance-card p {
  color: var(--landing-muted);
  line-height: 1.65;
}

.cta-section {
  background: radial-gradient(
      circle at 5% 95%,
      rgba(52, 211, 153, 0.1) 0%,
      transparent 30%
    ),
    radial-gradient(
      circle at 88% 8%,
      rgba(52, 211, 153, 0.1) 0%,
      transparent 36%
    ),
    var(--ss-surface-variant);
}

.cta-panel {
  max-width: 880px;
  margin: 0 auto;
  text-align: center;
  padding: clamp(1.6rem, 3vw, 2.4rem);
  border-radius: var(--landing-radius-xl);
  border: 1px solid var(--ss-border-strong);
  background: rgba(167, 243, 208, 0.93);
  box-shadow: var(--landing-shadow-strong);
}

.cta-panel h2 {
  font-family: var(--ss-font-family) !important;
  font-size: clamp(1.65rem, 4vw, 2.6rem);
  margin-bottom: 0.8rem;
}

.cta-panel > p {
  color: var(--ss-text-muted);
  line-height: 1.7;
}

.cta-actions {
  margin-top: 1.2rem;
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.cta-note {
  margin-top: 0.95rem;
  font-size: 0.9rem;
  color: var(--ss-text-muted);
}

.landing-footer {
  background: linear-gradient(165deg, var(--ss-bg-elevated) 0%, var(--ss-surface-variant) 58%, var(--ss-surface-variant) 100%);
  color: var(--ss-mint);
  padding: 2.6rem 0 0;
}

.landing-footer-shell {
  display: grid;
  grid-template-columns: 1.1fr 1.9fr;
  gap: 1.4rem;
}

.footer-brand {
  border: 1px solid rgba(52, 211, 153, 0.25);
  border-radius: 16px;
  background: rgba(167, 243, 208, 0.05);
  padding: 1rem;
}

.footer-brand-line {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  margin-bottom: 0.65rem;
}

.footer-brand-name {
  font-family: var(--ss-font-family) !important;
  font-size: 1.1rem;
}

.footer-brand p {
  color: rgba(167, 243, 208, 0.9);
  line-height: 1.65;
  font-size: 0.94rem;
}

.footer-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.8rem;
}

.footer-column {
  border: 1px solid rgba(52, 211, 153, 0.22);
  border-radius: 16px;
  background: rgba(167, 243, 208, 0.04);
  padding: 1rem;
  display: grid;
  gap: 0.42rem;
  align-content: start;
}

.footer-column h3 {
  font-family: var(--ss-font-family) !important;
  margin-bottom: 0.3rem;
  font-size: 0.98rem;
  color: var(--ss-mint);
}

.footer-link {
  border: none;
  background: transparent;
  color: var(--ss-mint);
  text-align: left;
  padding: 0;
  font-size: 0.92rem;
  cursor: pointer;
  line-height: 1.5;
}

.footer-link:hover,
.footer-link:focus-visible {
  color: var(--ss-primary);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.footer-mail {
  color: var(--ss-mint);
  text-decoration: underline;
  text-underline-offset: 3px;
  overflow-wrap: anywhere;
}

.footer-mail:hover {
  color: var(--ss-primary);
}

.footer-column p {
  font-size: 0.92rem;
  color: var(--ss-mint);
  line-height: 1.58;
}

.footer-bottom {
  margin-top: 1.35rem;
  border-top: 1px solid rgba(52, 211, 153, 0.24);
  padding: 0.95rem 1rem 1.1rem;
  text-align: center;
}

.footer-bottom p {
  color: var(--ss-mint);
  font-size: 0.86rem;
}

.cta-outline-btn {
  color: var(--ss-text);
  border: 1.5px solid var(--ss-text);
  background: transparent;
}

.cta-outline-btn:hover {
  color: var(--ss-text);
  background: rgba(52, 211, 153, 0.08);
}

[data-animate] {
  opacity: 0;
  transform: translateY(18px);
  transition:
    opacity 0.58s cubic-bezier(0.2, 0.7, 0.2, 1),
    transform 0.58s cubic-bezier(0.2, 0.7, 0.2, 1);
  transition-delay: var(--reveal-delay, 0ms);
}

[data-animate].in-view {
  opacity: 1;
  transform: translateY(0);
}

@keyframes orbitA {
  0%,
  100% {
    transform: translate(0, 0) scale(1);
  }
  50% {
    transform: translate(-16px, 20px) scale(1.04);
  }
}

@keyframes orbitB {
  0%,
  100% {
    transform: translate(0, 0) scale(1);
  }
  50% {
    transform: translate(18px, -16px) scale(1.03);
  }
}

@keyframes orbitC {
  0%,
  100% {
    transform: translate(0, 0);
  }
  50% {
    transform: translate(-14px, 14px);
  }
}

@keyframes typedCursorBlink {
  0%,
  49% {
    opacity: 1;
  }
  50%,
  100% {
    opacity: 0;
  }
}

@media (max-width: 1080px) {
  .hero-grid {
    grid-template-columns: 1fr;
  }

  .hero-copy {
    max-width: none;
  }

  .platform-stats,
  .pillars-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .workflow-grid,
  .impact-grid,
  .detail-grid,
  .governance-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .landing-footer-shell {
    grid-template-columns: 1fr;
  }

  .footer-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .hero-shell,
  .section-shell {
    width: min(1200px, calc(100% - 1.4rem));
  }

  .hero {
    min-height: auto;
    padding-bottom: 3.2rem;
  }

  .hero-topbar {
    margin-bottom: 2rem;
  }

  .hero-stat-grid {
    grid-template-columns: 1fr;
  }

  .hero-trust-line {
    flex-direction: column;
    align-items: center;
    gap: 0.55rem;
  }

  .platform-stats,
  .pillars-grid,
  .workflow-grid,
  .impact-grid,
  .detail-grid,
  .governance-grid {
    grid-template-columns: 1fr;
  }

  .footer-grid {
    grid-template-columns: 1fr;
  }

  .primary-btn,
  .secondary-btn {
    width: 100%;
    justify-content: center;
  }

  .hero-actions,
  .cta-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .section-heading p {
    font-size: 0.96rem;
  }

  .workflow-card,
  .platform-stat-card,
  .impact-stat-card,
  .detail-card,
  .governance-card,
  .pillar-card {
    padding: 1.05rem 0.95rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-decor,
  [data-animate] {
    animation: none !important;
    transition: none !important;
  }

  .typed-cursor {
    animation: none !important;
  }
}
</style>
