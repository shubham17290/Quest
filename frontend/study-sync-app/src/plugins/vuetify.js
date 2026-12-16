// src/plugins/vuetify.js
import "vuetify/styles"; // Vuetify styles
import { createVuetify } from "vuetify";
import { mdi } from "vuetify/iconsets/mdi";

/*
 * Luxury Emerald theme. These colors mirror the CSS custom properties in
 * src/assets/styles.css (--ss-*) — keep the two in sync; do not introduce
 * a second theme system.
 */
export default createVuetify({
  icons: {
    defaultSet: "mdi",
    sets: {
      mdi,
    },
  },
  theme: {
    defaultTheme: "luxuryEmerald",
    themes: {
      luxuryEmerald: {
        dark: true,
        colors: {
          background: "#050807",
          surface: "#0B100E",
          "surface-bright": "#121A16",
          "surface-light": "#121A16",
          "surface-variant": "#16211B",
          primary: "#34D399",
          "primary-darken-1": "#10B981",
          secondary: "#A7F3D0",
          "secondary-darken-1": "#6EE7B7",
          accent: "#D6B25E",
          error: "#F87171",
          info: "#7DD3FC",
          success: "#34D399",
          warning: "#FBBF24",
          "on-background": "#F2F7F3",
          "on-surface": "#F2F7F3",
          "on-surface-variant": "#A8B8AE",
          "on-primary": "#04120B",
          "on-secondary": "#04120B",
          "on-accent": "#1A1405",
          "on-error": "#1F0505",
          "on-info": "#04121F",
          "on-success": "#04120B",
          "on-warning": "#1F1502",
        },
        variables: {
          "border-color": "#A7F3D0",
          "border-opacity": 0.14,
          "high-emphasis-opacity": 0.92,
          "medium-emphasis-opacity": 0.72,
          "disabled-opacity": 0.38,
        },
      },
    },
  },
});
