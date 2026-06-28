module.exports = {
  ci: {
    collect: {
      numberOfRuns: 1,
      settings: {
        chromeFlags: "--no-sandbox --disable-dev-shm-usage",
      },
      url: ["http://127.0.0.1:4173"],
    },
    assert: {
      assertions: {
        "categories:performance": ["warn", { minScore: 0.9 }],
        "cumulative-layout-shift": ["warn", { maxNumericValue: 0.1 }],
        "largest-contentful-paint": ["warn", { maxNumericValue: 2500 }],
        "server-response-time": ["warn", { maxNumericValue: 800 }],
      },
    },
    upload: {
      outputDir: "step_archive/lhci-results",
      target: "filesystem",
    },
  },
};
