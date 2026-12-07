export default [
  {
    "name": "Core (TButton + TInput)",
    "path": "dist/index.js",
    "import": "{ TButton, TInput }",
    "ignore": [
      "vue",
      "@iconify/vue",
      "@vueuse/core",
      "vue-router",
      "codemirror"
    ],
    "limit": "7 KB"
  },
  {
    "name": "Full bundle",
    "path": "dist/index.js",
    "ignore": [
      "vue",
      "@iconify/vue",
      "@vueuse/core",
      "vue-router",
      "codemirror"
    ],
    "limit": "44 KB"
  },
  {
    "name": "Icons (system-uicons, opt-in)",
    "path": "dist/icons.js",
    "ignore": [
      "vue",
      "@iconify/vue",
      "@vueuse/core",
      "vue-router",
      "codemirror"
    ],
    "limit": "30 KB"
  },
  {
    "name": "Markdown (opt-in)",
    "path": "dist/markdown.js",
    "ignore": [
      "vue",
      "@iconify/vue",
      "@vueuse/core",
      "vue-router",
      "codemirror"
    ],
    "limit": "2 KB"
  },
  {
    "name": "Code editor (opt-in)",
    "path": "dist/code-editor.js",
    "ignore": [
      "vue",
      "@iconify/vue",
      "@vueuse/core",
      "vue-router",
      "codemirror"
    ],
    "limit": "10 KB"
  },
  {
    "name": "Motion (opt-in)",
    "path": "dist/motion.js",
    "ignore": [
      "vue",
      "@iconify/vue",
      "@vueuse/core",
      "vue-router",
      "codemirror"
    ],
    "limit": "2 KB"
  },
  {
    "name": "Schedule (opt-in)",
    "path": "dist/schedule.js",
    "ignore": [
      "vue",
      "@iconify/vue",
      "@vueuse/core",
      "vue-router",
      "codemirror"
    ],
    "limit": "24 KB"
  },
  {
    "name": "Styles",
    "path": "dist/index.css",
    // the backdrop pictures are separate files: measure the CSS alone
    "modifyEsbuildConfig": (config) => ({ ...config, external: [...(config.external ?? []), "./backdrops/*"] }),
    "limit": "60 KB"
  }
]
