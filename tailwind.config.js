/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        // BYYS brand palette
        navy: {
          50: "#f0f4fa",
          100: "#dae5f3",
          200: "#b6cce8",
          300: "#86a8d6",
          400: "#527fbd",
          500: "#345fa1",
          600: "#274b85",
          700: "#1f3c6b",
          800: "#1a3056",
          900: "#0f1e3a",
          950: "#081227",
        },
        honey: {
          50: "#fdf8ec",
          100: "#faedcf",
          200: "#f5d999",
          300: "#efc05c",
          400: "#eaa736",
          500: "#e08a1d",
          600: "#c66d13",
          700: "#a35012",
          800: "#833e15",
          900: "#6c3414",
        },
        amber: {
          50: "#fffbeb",
          100: "#fef3c7",
          200: "#fde68a",
          300: "#fcd34d",
          400: "#fbbf24",
          500: "#f59e0b",
          600: "#d97706",
          700: "#b45309",
        },
        cream: {
          50: "#fdfaf3",
          100: "#faf3e3",
          200: "#f5e8c8",
        },
        // shadcn-style tokens bound via CSS variables
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        // Arabic gets a system-friendly stack that includes Cairo / Tajawal
        // when the user has them installed locally. Inter remains the
        // primary font for Latin scripts.
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "Noto Sans Arabic",
          "sans-serif",
        ],
        display: ["Space Grotesk", "Inter", "sans-serif"],
        arabic: ["Cairo", "Tajawal", "Noto Sans Arabic", "system-ui", "sans-serif"],
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in-fast": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-in-scale": {
          from: { opacity: "0", transform: "scale(0.96)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
        "gradient-shift": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "slide-in-end": {
          from: { opacity: "0", transform: "translateX(20px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        "slide-in-start": {
          from: { opacity: "0", transform: "translateX(-20px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.5s ease-out",
        "fade-in-fast": "fade-in-fast 0.2s ease-out",
        "fade-in-scale": "fade-in-scale 0.4s ease-out",
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 1.5s infinite",
        "pulse-soft": "pulse-soft 2s ease-in-out infinite",
        "gradient-shift": "gradient-shift 8s ease infinite",
        "slide-in-end": "slide-in-end 0.4s ease-out",
        "slide-in-start": "slide-in-start 0.4s ease-out",
      },
      backgroundImage: {
        "hex-pattern":
          "radial-gradient(circle at 1px 1px, rgba(234, 167, 54, 0.12) 1px, transparent 0)",
      },
      // Encourage logical-property spacing utilities everywhere.
      // Tailwind v3 already supports `ms-*`, `me-*`, `ps-*`, `pe-*`,
      // `start-*`, `end-*`, `border-s`, `border-e`, `rounded-s`, `rounded-e`
      // out of the box — they automatically flip in RTL.
    },
  },
  plugins: [require("tailwindcss-animate")],
};
