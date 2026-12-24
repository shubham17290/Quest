<template>
  <div class="resources-page">
    <v-container class="resources-container">
      <header class="page-header">
        <p class="page-eyebrow">Explore</p>
        <h1 class="page-title">Learning Resources</h1>
        <p class="page-subtitle">
          Curated collection of educational resources and tools.
        </p>
      </header>

      <section class="toolbar" aria-label="Search and filter resources">
        <v-row align="center" class="toolbar-row">
          <v-col cols="12" sm="5" md="3">
            <v-select
              v-model="selectedCategory"
              :items="categories"
              label="Category"
              variant="outlined"
              density="comfortable"
              hide-details
            />
          </v-col>
          <v-col cols="12" sm="7" md="9">
            <v-text-field
              v-model="searchQuery"
              label="Search resources..."
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="comfortable"
              clearable
              hide-details
            />
          </v-col>
        </v-row>
      </section>

      <h2
        ref="resultsHeading"
        class="results-count"
        tabindex="-1"
        aria-live="polite"
      >
        {{ filteredResources.length }}
        {{ filteredResources.length === 1 ? "resource" : "resources" }}
        <template v-if="selectedCategory !== 'All'">
          in {{ selectedCategory }}
        </template>
        <template v-if="searchQuery.trim()">
          matching &ldquo;{{ searchQuery.trim() }}&rdquo;
        </template>
      </h2>

      <v-row>
        <template v-if="filteredResources.length > 0">
        <v-col
          v-for="resource in filteredResources"
          :key="resource.id"
          cols="12"
          sm="6"
          lg="4"
        >
          <v-card class="resource-card" elevation="0">
            <v-card-title class="resource-title">
              <span class="resource-icon">
                <v-icon :color="resource.color">{{ resource.icon }}</v-icon>
              </span>
              <span class="resource-title-text">{{ resource.title }}</span>
            </v-card-title>
            <v-card-subtitle class="resource-meta">
              <v-chip size="small" variant="tonal" :color="resource.color">
                {{ resource.category }}
              </v-chip>
              <v-chip v-if="resource.free" size="small" variant="tonal" color="success">
                Free
              </v-chip>
            </v-card-subtitle>
            <v-card-text class="resource-body">
              <p class="resource-description">{{ resource.description }}</p>
              <div class="tags-container">
                <v-chip
                  v-for="tag in resource.tags"
                  :key="tag"
                  size="x-small"
                  variant="outlined"
                  class="tag-chip"
                >
                  {{ tag }}
                </v-chip>
              </div>
            </v-card-text>
            <v-card-actions class="resource-actions">
              <v-btn
                :href="safeHttpUrl(resource.url) || undefined"
                :disabled="!safeHttpUrl(resource.url)"
                target="_blank"
                rel="noopener noreferrer"
                color="primary"
                variant="elevated"
                size="small"
                append-icon="mdi-open-in-new"
                :aria-label="`Visit ${resource.title} (opens in new tab)`"
              >
                Visit Site
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
        </template>
        <v-col v-else cols="12">
          <div class="state-panel">
        <span class="state-icon">
          <v-icon size="36">mdi-magnify-close</v-icon>
        </span>
        <p class="state-title">No resources found</p>
        <p class="state-text">
          Nothing matches your current search or category. Try a different
          search term or category.
          </p>
          </div>
        </v-col>
      </v-row>

      <v-card class="panel-card section-panel" elevation="0">
        <v-card-title class="panel-title">
          <span class="panel-icon">
            <v-icon>mdi-book-open-variant</v-icon>
          </span>
          Study Tips &amp; Techniques
        </v-card-title>
        <v-card-text class="panel-body">
          <v-expansion-panels class="tips-panels">
            <v-expansion-panel
              v-for="(tip, index) in studyTips"
              :key="index"
              class="tip-panel"
              elevation="0"
            >
              <v-expansion-panel-title class="tip-title">
                <v-icon color="primary" class="tip-icon">{{ tip.icon }}</v-icon>
                {{ tip.title }}
              </v-expansion-panel-title>
              <v-expansion-panel-text class="tip-body">
                <p>{{ tip.description }}</p>
                <ul class="tip-points">
                  <li v-for="(point, i) in tip.points" :key="i">
                    {{ point }}
                  </li>
                </ul>
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
        </v-card-text>
      </v-card>

      <v-card class="panel-card section-panel" elevation="0">
        <v-card-title class="panel-title">
          <span class="panel-icon">
            <v-icon>mdi-school-outline</v-icon>
          </span>
          Popular Topics
        </v-card-title>
        <v-card-text class="panel-body">
          <div class="topics-grid">
            <v-chip
              v-for="topic in popularTopics"
              :key="topic"
              size="large"
              color="primary"
              variant="outlined"
              class="topic-chip"
              tabindex="0"
              role="button"
              :aria-label="`Search resources for ${topic}`"
              @click="searchTopic(topic)"
              @keydown.enter.prevent="searchTopic(topic)"
              @keydown.space.prevent="searchTopic(topic)"
            >
              {{ topic }}
            </v-chip>
          </div>
        </v-card-text>
      </v-card>
    </v-container>
  </div>
</template>

<script>
import { safeHttpUrl } from "../utils/url";

export default {
  name: "ResourcesPage",
  data() {
    return {
      searchQuery: "",
      selectedCategory: "All",
      categories: [
        "All",
        "Programming",
        "Mathematics",
        "Science",
        "Languages",
        "Design",
        "Business",
        "General",
      ],
      resources: [
        {
          id: 1,
          title: "Khan Academy",
          description:
            "Free online courses, lessons and practice for all subjects",
          category: "General",
          url: "https://www.khanacademy.org",
          icon: "mdi-school",
          color: "success",
          free: true,
          tags: ["Math", "Science", "Economics", "Arts"],
        },
        {
          id: 2,
          title: "Coursera",
          description: "Learn from top universities and companies worldwide",
          category: "General",
          url: "https://www.coursera.org",
          icon: "mdi-certificate",
          color: "info",
          free: false,
          tags: [
            "Courses",
            "Certificates",
            "Specializations",
            "Machine Learning",
            "Data Science",
          ],
        },
        {
          id: 3,
          title: "freeCodeCamp",
          description: "Learn to code for free with interactive challenges",
          category: "Programming",
          url: "https://www.freecodecamp.org",
          icon: "mdi-code-braces",
          color: "success",
          free: true,
          tags: ["Web Dev", "JavaScript", "Python", "Projects"],
        },
        {
          id: 4,
          title: "MDN Web Docs",
          description: "Comprehensive web development documentation",
          category: "Programming",
          url: "https://developer.mozilla.org",
          icon: "mdi-web",
          color: "info",
          free: true,
          tags: ["HTML", "CSS", "JavaScript", "Reference"],
        },
        {
          id: 5,
          title: "Duolingo",
          description: "Learn languages through fun, bite-sized lessons",
          category: "Languages",
          url: "https://www.duolingo.com",
          icon: "mdi-translate",
          color: "success",
          free: true,
          tags: ["Spanish", "French", "German", "Multiple Languages"],
        },
        {
          id: 6,
          title: "edX",
          description: "Online courses from leading universities",
          category: "General",
          url: "https://www.edx.org",
          icon: "mdi-school-outline",
          color: "error",
          free: false,
          tags: ["MOOCs", "University", "Professional"],
        },
        {
          id: 7,
          title: "LeetCode",
          description: "Practice coding problems and prepare for interviews",
          category: "Programming",
          url: "https://leetcode.com",
          icon: "mdi-code-tags",
          color: "warning",
          free: true,
          tags: ["Algorithms", "Interview Prep", "Coding Challenges"],
        },
        {
          id: 8,
          title: "Wolfram Alpha",
          description: "Computational intelligence for math and science",
          category: "Mathematics",
          url: "https://www.wolframalpha.com",
          icon: "mdi-calculator-variant",
          color: "error",
          free: true,
          tags: ["Calculator", "Equations", "Problem Solving"],
        },
        {
          id: 9,
          title: "Figma",
          description: "Collaborative interface design tool",
          category: "Design",
          url: "https://www.figma.com",
          icon: "mdi-palette",
          color: "#c4b5fd",
          free: true,
          tags: ["UI/UX", "Design", "Prototyping"],
        },
        {
          id: 10,
          title: "YouTube Edu",
          description: "Educational videos on every subject imaginable",
          category: "General",
          url: "https://www.youtube.com/education",
          icon: "mdi-youtube",
          color: "error",
          free: true,
          tags: ["Videos", "Tutorials", "Lectures"],
        },
        {
          id: 11,
          title: "MIT OpenCourseWare",
          description: "Free lecture notes, exams, and videos from MIT",
          category: "General",
          url: "https://ocw.mit.edu",
          icon: "mdi-book-open-page-variant",
          color: "error",
          free: true,
          tags: ["MIT", "University", "Free Courses"],
        },
        {
          id: 12,
          title: "Stack Overflow",
          description: "Q&A community for programmers",
          category: "Programming",
          url: "https://stackoverflow.com",
          icon: "mdi-stack-overflow",
          color: "warning",
          free: true,
          tags: ["Q&A", "Community", "Programming Help"],
        },
        {
          id: 13,
          title: "Codecademy",
          description: "Interactive coding lessons and projects",
          category: "Programming",
          url: "https://www.codecademy.com",
          icon: "mdi-laptop",
          color: "info",
          free: false,
          tags: ["Coding", "Interactive", "Projects"],
        },
        {
          id: 14,
          title: "Quizlet",
          description: "Study tools including flashcards and games",
          category: "General",
          url: "https://quizlet.com",
          icon: "mdi-cards",
          color: "info",
          free: true,
          tags: ["Flashcards", "Study Tools", "Memorization"],
        },
        {
          id: 15,
          title: "TED-Ed",
          description: "Educational videos that spark curiosity",
          category: "General",
          url: "https://ed.ted.com",
          icon: "mdi-lightbulb-on",
          color: "error",
          free: true,
          tags: ["Videos", "Education", "Ideas"],
        },
        {
          id: 16,
          title: "Fast.ai",
          description: "Practical deep learning for coders",
          category: "Programming",
          url: "https://www.fast.ai",
          icon: "mdi-robot",
          color: "#c4b5fd",
          free: true,
          tags: ["Machine Learning", "Deep Learning", "AI", "Python"],
        },
        {
          id: 17,
          title: "Google ML Crash Course",
          description: "Machine learning fundamentals with TensorFlow",
          category: "Programming",
          url: "https://developers.google.com/machine-learning/crash-course",
          icon: "mdi-google",
          color: "info",
          free: true,
          tags: ["Machine Learning", "TensorFlow", "Data Science", "AI"],
        },
        {
          id: 18,
          title: "Kaggle",
          description: "Data science competitions and learning platform",
          category: "Programming",
          url: "https://www.kaggle.com/learn",
          icon: "mdi-chart-line",
          color: "#67e8f9",
          free: true,
          tags: ["Machine Learning", "Data Science", "Python", "Competitions"],
        },
        {
          id: 19,
          title: "Udacity",
          description: "Tech-focused nanodegree programs",
          category: "Programming",
          url: "https://www.udacity.com",
          icon: "mdi-school",
          color: "info",
          free: false,
          tags: [
            "Web Development",
            "Machine Learning",
            "Cloud Computing",
            "Mobile Development",
          ],
        },
        {
          id: 20,
          title: "AWS Training",
          description: "Learn cloud computing with AWS",
          category: "Programming",
          url: "https://aws.amazon.com/training",
          icon: "mdi-cloud",
          color: "warning",
          free: true,
          tags: ["Cloud Computing", "AWS", "DevOps", "Infrastructure"],
        },
        {
          id: 21,
          title: "Microsoft Learn",
          description: "Learn Microsoft technologies and cloud services",
          category: "Programming",
          url: "https://learn.microsoft.com",
          icon: "mdi-microsoft",
          color: "info",
          free: true,
          tags: ["Cloud Computing", "Azure", "Cybersecurity", ".NET"],
        },
        {
          id: 22,
          title: "Cybrary",
          description: "Free cybersecurity training and certifications",
          category: "Programming",
          url: "https://www.cybrary.it",
          icon: "mdi-shield-lock",
          color: "error",
          free: true,
          tags: [
            "Cybersecurity",
            "Ethical Hacking",
            "Network Security",
            "Certifications",
          ],
        },
        {
          id: 23,
          title: "Flutter",
          description: "Build mobile apps with Google's UI toolkit",
          category: "Programming",
          url: "https://flutter.dev/learn",
          icon: "mdi-cellphone",
          color: "info",
          free: true,
          tags: ["Mobile Development", "Flutter", "Dart", "Cross-platform"],
        },
        {
          id: 24,
          title: "React Native Docs",
          description: "Build native mobile apps using React",
          category: "Programming",
          url: "https://reactnative.dev/docs/getting-started",
          icon: "mdi-react",
          color: "#67e8f9",
          free: true,
          tags: ["Mobile Development", "React", "JavaScript", "Cross-platform"],
        },
        {
          id: 25,
          title: "HubSpot Academy",
          description: "Digital marketing and sales training",
          category: "Business",
          url: "https://academy.hubspot.com",
          icon: "mdi-bullhorn",
          color: "warning",
          free: true,
          tags: [
            "Digital Marketing",
            "SEO",
            "Content Marketing",
            "Business Analytics",
          ],
        },
        {
          id: 26,
          title: "Google Analytics Academy",
          description: "Learn data analytics and measurement",
          category: "Business",
          url: "https://analytics.google.com/analytics/academy",
          icon: "mdi-google-analytics",
          color: "warning",
          free: true,
          tags: [
            "Business Analytics",
            "Data Analysis",
            "Digital Marketing",
            "Web Analytics",
          ],
        },
        {
          id: 27,
          title: "Canva Design School",
          description: "Graphic design tutorials and courses",
          category: "Design",
          url: "https://www.canva.com/designschool",
          icon: "mdi-palette-advanced",
          color: "#c4b5fd",
          free: true,
          tags: ["Graphic Design", "Visual Design", "Branding", "Social Media"],
        },
        {
          id: 28,
          title: "Adobe Creative Cloud Tutorials",
          description: "Master Adobe creative software",
          category: "Design",
          url: "https://helpx.adobe.com/support.html",
          icon: "mdi-adobe",
          color: "error",
          free: false,
          tags: ["Graphic Design", "Photo Editing", "Video Editing", "UI/UX"],
        },
        {
          id: 29,
          title: "DataCamp",
          description: "Learn data science interactively",
          category: "Programming",
          url: "https://www.datacamp.com",
          icon: "mdi-database",
          color: "success",
          free: false,
          tags: ["Data Science", "Python", "R", "Machine Learning"],
        },
        {
          id: 30,
          title: "The Odin Project",
          description: "Full-stack web development curriculum",
          category: "Programming",
          url: "https://www.theodinproject.com",
          icon: "mdi-web",
          color: "warning",
          free: true,
          tags: ["Web Development", "JavaScript", "Ruby", "Full Stack"],
        },
      ],
      studyTips: [
        {
          icon: "mdi-brain",
          title: "Active Recall",
          description: "Test yourself frequently instead of passive reading",
          points: [
            "Close your notes and try to remember key concepts",
            "Use flashcards to quiz yourself",
            "Explain topics out loud without looking at notes",
            "Practice retrieving information regularly",
          ],
        },
        {
          icon: "mdi-repeat",
          title: "Spaced Repetition",
          description:
            "Review material at increasing intervals for better retention",
          points: [
            "Review new material within 24 hours",
            "Review again after 3 days, then 7 days",
            "Use apps like Anki for automated spacing",
            "Focus more on difficult topics",
          ],
        },
        {
          icon: "mdi-timer-sand",
          title: "Pomodoro Technique",
          description: "Break study time into focused intervals",
          points: [
            "Study for 25 minutes without distractions",
            "Take a 5-minute break",
            "After 4 sessions, take a 15-30 minute break",
            "Track your completed sessions",
          ],
        },
        {
          icon: "mdi-teach",
          title: "Feynman Technique",
          description: "Learn by teaching concepts in simple terms",
          points: [
            "Choose a concept and study it",
            "Explain it in simple language as if teaching a child",
            "Identify gaps in your understanding",
            "Review and simplify further",
          ],
        },
        {
          icon: "mdi-sitemap",
          title: "Mind Mapping",
          description: "Visualize connections between concepts",
          points: [
            "Start with main topic in the center",
            "Branch out to subtopics",
            "Use colors and images for memory",
            "Show relationships between ideas",
          ],
        },
      ],
      popularTopics: [
        "Web Development",
        "Data Science",
        "Machine Learning",
        "Python Programming",
        "Digital Marketing",
        "Graphic Design",
        "Business Analytics",
        "Mobile Development",
        "Cybersecurity",
        "Cloud Computing",
      ],
    };
  },
  computed: {
    filteredResources() {
      let filtered = this.resources;

      if (this.selectedCategory !== "All") {
        filtered = filtered.filter((r) => r.category === this.selectedCategory);
      }

      const tokens = this.searchQuery
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);
      if (tokens.length) {
        filtered = filtered.filter((r) => {
          const haystack = [r.title, r.description, r.category, ...r.tags]
            .join(" ")
            .toLowerCase();
          return tokens.every((token) => haystack.includes(token));
        });
      }

      return filtered;
    },
  },
  methods: {
    safeHttpUrl,
    searchTopic(topic) {
      this.selectedCategory = "All";
      this.searchQuery = topic;
      this.$nextTick(() => {
        const heading = this.$refs.resultsHeading;
        if (!heading) return;
        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        // Scroll first (scroll-margin-top clears the fixed navbar),
        // then focus without scrolling so the smooth scroll is not
        // cancelled by an instant focus jump.
        heading.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        });
        heading.focus({ preventScroll: true });
      });
    },
  },
};
</script>

<style scoped>
.resources-page {
  min-height: 100vh;
  width: 100%;
  padding: var(--ss-space-10) var(--ss-space-4) var(--ss-space-16);
  background:
    radial-gradient(720px 360px at 12% -80px, rgba(52, 211, 153, 0.14), transparent 65%),
    radial-gradient(640px 320px at 92% 0, rgba(214, 178, 94, 0.08), transparent 60%),
    var(--ss-bg);
  color: var(--ss-text);
}

.resources-container {
  max-width: var(--ss-container-max);
  padding: 0;
}

.page-header {
  margin-bottom: var(--ss-space-8);
}

.page-eyebrow {
  margin: 0 0 var(--ss-space-2);
  color: var(--ss-gold);
  font-size: var(--ss-font-size-xs);
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.page-title {
  margin: 0 0 var(--ss-space-2);
  color: var(--ss-text);
  font-size: var(--ss-font-size-3xl);
  font-weight: 800;
  line-height: 1.15;
}

.page-subtitle {
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-base);
}

.toolbar {
  margin-bottom: var(--ss-space-6);
  padding: var(--ss-space-4);
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-surface);
  box-shadow: var(--ss-shadow-sm);
}

.toolbar-row {
  row-gap: var(--ss-space-3);
}

.results-count {
  margin: 0 0 var(--ss-space-4);
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  font-weight: var(--ss-font-weight-medium);
  /* Keep the heading clear of the fixed 72px navbar when scrolled to. */
  scroll-margin-top: 96px;
}

.results-count:focus {
  outline: none;
}

.resource-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg) !important;
  background: var(--ss-surface);
  box-shadow: var(--ss-shadow-sm);
  transition:
    transform var(--ss-transition-base),
    border-color var(--ss-transition-base),
    box-shadow var(--ss-transition-base);
}

.resource-card:hover {
  transform: translateY(-4px);
  border-color: var(--ss-border-strong);
  box-shadow: var(--ss-shadow-md);
}

.resource-title {
  display: flex;
  align-items: center;
  gap: var(--ss-space-3);
  padding: var(--ss-space-5) var(--ss-space-5) var(--ss-space-2);
  color: var(--ss-text);
  font-size: var(--ss-font-size-lg);
  font-weight: 700;
  line-height: 1.35;
  white-space: normal;
}

.resource-icon {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: var(--ss-surface-variant);
}

.resource-title-text {
  overflow-wrap: anywhere;
}

.resource-meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ss-space-2);
  padding: 0 var(--ss-space-5);
  opacity: 1;
}

.resource-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: var(--ss-space-3) var(--ss-space-5) var(--ss-space-2);
}

.resource-description {
  display: -webkit-box;
  min-height: 3.2em;
  margin: 0;
  overflow: hidden;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: 1.6;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ss-space-1);
  margin-top: auto;
  padding-top: var(--ss-space-3);
}

.tag-chip {
  border-color: var(--ss-border-strong);
  color: var(--ss-mint);
}

.resource-actions {
  padding: var(--ss-space-3) var(--ss-space-4) var(--ss-space-4);
  border-top: 1px solid var(--ss-border);
}

.panel-card {
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-lg) !important;
  background: var(--ss-surface);
  box-shadow: var(--ss-shadow-sm);
}

.section-panel {
  margin-top: var(--ss-space-8);
}

.panel-title {
  display: flex;
  align-items: center;
  gap: var(--ss-space-3);
  padding: var(--ss-space-5) var(--ss-space-5) 0;
  color: var(--ss-text);
  font-size: var(--ss-font-size-xl);
  font-weight: 700;
  white-space: normal;
}

.panel-icon {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md);
  background: var(--ss-surface-variant);
  color: var(--ss-gold);
}

.panel-body {
  padding: var(--ss-space-4) var(--ss-space-5) var(--ss-space-5);
  color: var(--ss-text-muted);
}

.tips-panels {
  display: flex;
  flex-direction: column;
  gap: var(--ss-space-3);
}

.tip-panel {
  border: 1px solid var(--ss-border);
  border-radius: var(--ss-radius-md) !important;
  background: var(--ss-bg-elevated);
  color: var(--ss-text);
}

.tip-panel::before {
  box-shadow: none;
}

.tip-title {
  color: var(--ss-text);
  font-weight: 600;
}

.tip-icon {
  margin-right: var(--ss-space-3);
}

.tip-body {
  color: var(--ss-text-muted);
  line-height: 1.65;
}

.tip-body p {
  margin: 0;
}

.tip-points {
  margin: var(--ss-space-3) 0 0;
  padding-left: var(--ss-space-5);
}

.tip-points li {
  margin-bottom: var(--ss-space-1);
}

.tip-points li::marker {
  color: var(--ss-primary);
}

.topics-grid {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ss-space-3);
}

.topic-chip {
  border-color: var(--ss-border-strong);
  color: var(--ss-mint);
  cursor: pointer;
  transition:
    background var(--ss-transition-fast),
    border-color var(--ss-transition-fast);
}

.topic-chip:hover {
  border-color: var(--ss-primary);
  background: var(--ss-surface-variant);
}

.state-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ss-space-3);
  padding: var(--ss-space-12) var(--ss-space-6);
  border: 1px dashed var(--ss-border-strong);
  border-radius: var(--ss-radius-lg);
  background: var(--ss-surface);
  text-align: center;
}

.state-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 72px;
  height: 72px;
  border: 1px solid var(--ss-border);
  border-radius: 50%;
  background: var(--ss-surface-variant);
  color: var(--ss-primary);
}

.state-title {
  margin: 0;
  color: var(--ss-text);
  font-size: var(--ss-font-size-lg);
  font-weight: 700;
}

.state-text {
  max-width: 440px;
  margin: 0;
  color: var(--ss-text-muted);
  font-size: var(--ss-font-size-sm);
  line-height: 1.6;
}

@media (max-width: 599px) {
  .resources-page {
    padding: var(--ss-space-6) var(--ss-space-3) var(--ss-space-12);
  }

  .page-title {
    font-size: var(--ss-font-size-2xl);
  }

  .toolbar {
    padding: var(--ss-space-3);
  }

  .resource-description {
    min-height: 0;
  }

  .panel-title {
    padding: var(--ss-space-4) var(--ss-space-4) 0;
    font-size: var(--ss-font-size-lg);
  }

  .panel-body {
    padding: var(--ss-space-4);
  }
}

@media (prefers-reduced-motion: reduce) {
  .resource-card,
  .topic-chip {
    transition: none;
  }

  .resource-card:hover {
    transform: none;
  }
}
</style>
