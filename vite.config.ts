import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import Icons from "unplugin-icons/vite";
import { defineConfig } from "vite-plus";

const srcDir = decodeURIComponent(new URL("./src", import.meta.url).pathname).replace(
    /^\/([A-Za-z]:\/)/,
    "$1",
);

export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
        Icons({
            compiler: "jsx",
            jsx: "react",
        }),
    ],
    resolve: {
        alias: {
            "@": srcDir,
        },
    },
    fmt: {
        tabWidth: 4,
        bracketSameLine: true,
        sortTailwindcss: {
            functions: ["cn"],
            stylesheet: "./src/styles/global.css",
        },
        ignorePatterns: ["dist"],
    },
    lint: {
        options: {
            typeAware: true,
            typeCheck: true,
        },
        ignorePatterns: ["dist"],
    },
    staged: {
        "*": "vp check --fix",
    },
});
