import js from "@eslint/js";
import globals from "globals";
import { defineConfig } from "eslint/config";

export default defineConfig([
  { files: ["**/*.{js,mjs,cjs}"], plugins: { js }, extends: ["js/recommended"], languageOptions: { globals: globals.node } },
]);


//eslint does not support the latest version of node js and it is giving error for the latest syntax of node js like import and export so we have to use the eslint config file in mjs format and we have to use the eslint recommended rules for javascript and we have to use the globals for node js in eslint config file.