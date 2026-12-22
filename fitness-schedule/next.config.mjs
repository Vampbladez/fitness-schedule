const isCI = process.env.GITHUB_ACTIONS === "true";

const repo = "/fitness-schedule";

const nextConfig = {
  output: "export",
  basePath: isCI ? repo : "",
};

export default nextConfig;