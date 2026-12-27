import fs from "node:fs";
import path from "node:path";

import * as ts from "typescript";

import {
    MODULE_GRAPH_CYTOSCAPE_PATH,
    MODULE_GRAPH_OUTPUT_DIRECTORY,
    MODULE_GRAPH_OUTPUT_FILENAME,
    MODULE_GRAPH_TSCONFIG,
} from "./constants/graph";
import { createModuleGraphTemplate } from "./templates/graph.template";
import { discoverModuleDependencies } from "./utils/graph-dependencies.utils";
import { discoverModules } from "./utils/graph-discovery.utils";

function formatDiagnostics(diagnostics: readonly ts.Diagnostic[]): string {
    return ts.formatDiagnosticsWithColorAndContext([...diagnostics], {
        getCurrentDirectory: () => process.cwd(),
        getCanonicalFileName: (fileName) => fileName,
        getNewLine: () => ts.sys.newLine,
    });
}

function loadTypeScriptProgram(rootDirectory: string): ts.Program {
    const configPath = path.resolve(rootDirectory, MODULE_GRAPH_TSCONFIG);
    const configFile = ts.readConfigFile(configPath, (filePath) => ts.sys.readFile(filePath));
    if (configFile.error) {
        throw new Error(formatDiagnostics([configFile.error]));
    }
    const parsedConfig = ts.parseJsonConfigFileContent(configFile.config, ts.sys, rootDirectory, undefined, configPath);
    if (parsedConfig.errors.length > 0) {
        throw new Error(formatDiagnostics(parsedConfig.errors));
    }
    return ts.createProgram({ rootNames: parsedConfig.fileNames, options: parsedConfig.options });
}

function readCytoscapeSource(rootDirectory: string): string {
    const cytoscapePath = path.resolve(rootDirectory, MODULE_GRAPH_CYTOSCAPE_PATH);
    return fs.readFileSync(cytoscapePath, "utf8");
}

function writeGraphFile(rootDirectory: string, html: string): string {
    const outputDirectory = path.resolve(rootDirectory, MODULE_GRAPH_OUTPUT_DIRECTORY);
    const outputPath = path.join(outputDirectory, MODULE_GRAPH_OUTPUT_FILENAME);
    fs.mkdirSync(outputDirectory, { recursive: true });
    fs.writeFileSync(outputPath, html, "utf8");
    return outputPath;
}

function generateModuleGraph(): void {
    const rootDirectory = process.cwd();
    const program = loadTypeScriptProgram(rootDirectory);
    const modules = discoverModules(program, rootDirectory);
    const dependencies = discoverModuleDependencies(modules, program.getTypeChecker());
    const cytoscapeSource = readCytoscapeSource(rootDirectory);
    const html = createModuleGraphTemplate(modules, dependencies, cytoscapeSource);
    const outputPath = writeGraphFile(rootDirectory, html);
    console.info(`Module graph generated: ${outputPath}`);
}

try {
    generateModuleGraph();
} catch (error) {
    console.error("Failed to generate module graph:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
}
