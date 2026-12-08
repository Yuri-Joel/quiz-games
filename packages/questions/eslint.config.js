import base from "@kamba/config/eslint";

export default [
  ...base,
  {
    files: ["scripts/**"],
    rules: { "no-console": "off" },
  },
];
