import path from "node:path";

export const MODULE_GRAPH_SOURCE_DIRECTORIES = ["src/core", "src/modules"] as const;

export const MODULE_GRAPH_OUTPUT_DIRECTORY = "generated";
export const MODULE_GRAPH_OUTPUT_FILENAME = "module-graph.html";

export const MODULE_GRAPH_TSCONFIG = "tsconfig.app.json";

export const MODULE_GRAPH_CYTOSCAPE_PATH = path.join("node_modules", "cytoscape", "dist", "cytoscape.min.js");
