// Runs against the output of `npm run build`, separately from the unit tests.
module.exports = {
  testEnvironment: "jsdom",
  testMatch: ["<rootDir>/smoke/**/*.smoke.js"],
  transform: {},
};
