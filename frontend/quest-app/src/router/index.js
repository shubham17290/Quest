import { nextTick } from "vue";
import { createRouter, createWebHistory } from "vue-router";
import store from "../store";
import LandingPage from "@/components/LandingPage.vue";

// Route components are lazy-loaded so the landing page does not ship
// every dashboard tool in the initial bundle.
const HomePage = () => import("../views/HomePage.vue");
const UserRegister = () => import("../components/UserRegister.vue");
const UserLogin = () => import("../components/UserLogin.vue");
const UserProfile = () => import("../components/UserProfile.vue");
const NotFound = () => import("@/components/NotFound.vue");
const ForgotPassword = () => import("@/components/ForgotPassword.vue");
const StudyMaterialsPage = () => import("../views/StudyMaterialsPage.vue");
const QuizPage = () => import("../views/QuizPage.vue");
const ProgressTrackerPage = () =>
  import("../views/ProgressTrackerPage.vue");
const GoalsPage = () => import("../views/GoalsPage.vue");
const StudyPlannerPage = () => import("../views/StudyPlannerPage.vue");
const ResourcesPage = () => import("../views/ResourcesPage.vue");

const routes = [
  {
    path: "/",
    component: LandingPage,
    meta: {
      hideNavbar: true,
      hideFooter: true,
      title: "Professional Study Operations",
    },
  },
  {
    path: "/home",
    component: HomePage,
    meta: { requiresAuth: true, title: "Home" },
  },
  { path: "/register", component: UserRegister, meta: { title: "Create Account" } },
  { path: "/login", component: UserLogin, meta: { title: "Login" } },
  {
    path: "/profile",
    component: UserProfile,
    meta: { requiresAuth: true, title: "Profile" },
  },
  {
    path: "/landing",
    component: LandingPage,
    meta: {
      hideNavbar: true,
      hideFooter: true,
      title: "Professional Study Operations",
    },
  },
  {
    path: "/forgot-password",
    component: ForgotPassword,
    meta: { title: "Forgot Password" },
  },
  {
    path: "/materials",
    component: StudyMaterialsPage,
    meta: { requiresAuth: true, title: "Study Materials" },
  },
  {
    path: "/quizzes",
    component: QuizPage,
    meta: { requiresAuth: true, title: "Quizzes" },
  },
  {
    path: "/progress",
    component: ProgressTrackerPage,
    meta: { requiresAuth: true, title: "Progress Tracker" },
  },
  {
    path: "/goals",
    component: GoalsPage,
    meta: { requiresAuth: true, title: "Goals" },
  },
  {
    path: "/planner",
    component: StudyPlannerPage,
    meta: { requiresAuth: true, title: "Study Planner" },
  },
  { path: "/resources", component: ResourcesPage, meta: { title: "Learning Resources" } },
  {
    path: "/:catchAll(.*)",
    component: NotFound,
    meta: { title: "Page Not Found" },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    if (to.hash) {
      return { el: to.hash };
    }
    return { top: 0 };
  },
});

// Route guard for authentication
router.beforeEach((to, from, next) => {
  const isAuthenticated = store.getters.isAuthenticated;
  if (to.meta.requiresAuth && !isAuthenticated) {
    next("/login");
    return;
  }
  if (isAuthenticated && (to.path === "/login" || to.path === "/register")) {
    next("/home");
    return;
  }
  next();
});

router.afterEach((to, from) => {
  document.title = to.meta.title ? `${to.meta.title} | Quest` : "Quest";
  // Move focus to the page content on in-app navigation so keyboard and
  // screen-reader users land at the top of the new page. The initial
  // navigation (no matched "from" route) must not steal focus on load.
  if (from.matched.length) {
    nextTick(() => {
      const main = document.getElementById("main-content");
      if (main) {
        main.focus({ preventScroll: true });
      }
    });
  }
});

export default router;
