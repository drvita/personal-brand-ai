/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "no-circular",
      severity: "error",
      comment: "Circular dependencies are forbidden across src/.",
      from: {},
      to: {
        circular: true,
      },
    },
    {
      name: "domain-is-pure",
      severity: "error",
      comment: "src/domain must not depend on application, infrastructure, features, app, or external packages.",
      from: {
        path: "^src/domain",
      },
      to: {
        path: "^src/(application|infrastructure|features|app|generated)|^node_modules",
      },
    },
    {
      name: "application-only-depends-on-domain",
      severity: "error",
      comment: "src/application must only depend on src/domain (no infrastructure, app, features, or Next.js).",
      from: {
        path: "^src/application",
      },
      to: {
        path: "^src/(infrastructure|features|app|generated)|^node_modules/next",
      },
    },
  ],
  options: {
    doNotFollow: {
      path: "node_modules",
    },
    tsPreCompilationDeps: true,
    tsConfig: {
      fileName: "tsconfig.json",
    },
  },
};
