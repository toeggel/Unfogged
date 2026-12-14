export default {
  "*": process.env.FORMAT_CHECK === "1" ? "prettier --check --ignore-unknown" : "prettier --write --ignore-unknown",
};
