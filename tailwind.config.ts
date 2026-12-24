import type { Config } from "tailwindcss";
const config: Config = { content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"], theme: { extend: { colors: { ink: "#090b12", panel: "#111521", violet: "#a78bfa", mint: "#5eead4" } } }, plugins: [] };
export default config;
