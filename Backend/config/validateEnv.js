const requiredEnvVars = ["MONGO_URI", "ACCESS_TOKEN_SECRET", "REFRESH_TOKEN_SECRET"];

// Fail fast: kuch missing hai to server start hi mat karo
export const validateEnv = () => {
  const problems = requiredEnvVars.filter((key) => !process.env[key]).map((key) => `${key} is missing`);

  if (process.env.NODE_ENV === "production") {
    if (!process.env.CLIENT_URL) problems.push("CLIENT_URL is missing");
    for (const key of ["ACCESS_TOKEN_SECRET", "REFRESH_TOKEN_SECRET"]) {
      if (process.env[key] && process.env[key].length < 32) {
        problems.push(`${key} must be at least 32 characters`);
      }
    }
    if (process.env.ACCESS_TOKEN_SECRET === process.env.REFRESH_TOKEN_SECRET) {
      problems.push("Access and refresh token secrets must be different");
    }
  }

  if (problems.length > 0) {
    console.error(`Invalid environment:\n- ${problems.join("\n- ")}`);
    process.exit(1);
  }
};
