import path from "node:path";

import * as ts from "typescript";

import { MODULE_GRAPH_SOURCE_DIRECTORIES } from "../constants/graph";
import type { ModuleGraphNode } from "../types/graph";

function isInsideDirectory(filePath: string, directory: string): boolean {
    const relativePath = path.relative(directory, filePath);

    return relativePath.length > 0 && !relativePath.startsWith("..") && !path.isAbsolute(relativePath);
}

function belongsToSourceDirectories(filePath: string, rootDirectory: string): boolean {
    return MODULE_GRAPH_SOURCE_DIRECTORIES.some((directory) =>
        isInsideDirectory(filePath, path.resolve(rootDirectory, directory)),
    );
}

function isModuleDecorator(decorator: ts.Decorator): boolean {
    const expression = decorator.expression;
    return (
        ts.isCallExpression(expression) &&
        ts.isIdentifier(expression.expression) &&
        expression.expression.text === "Module"
    );
}

function hasModuleDecorator(node: ts.ClassDeclaration): boolean {
    const decorators = ts.canHaveDecorators(node) ? ts.getDecorators(node) : undefined;
    return decorators?.some(isModuleDecorator) ?? false;
}

function getModuleClasses(sourceFile: ts.SourceFile): ts.ClassDeclaration[] {
    return sourceFile.statements.filter(
        (statement): statement is ts.ClassDeclaration =>
            ts.isClassDeclaration(statement) && statement.name !== undefined && hasModuleDecorator(statement),
    );
}

function createModuleNode(
    declaration: ts.ClassDeclaration,
    sourceFile: ts.SourceFile,
    rootDirectory: string,
    index: number,
): ModuleGraphNode {
    return {
        id: `module-${index}`,
        name: declaration.name?.text ?? "UnnamedModule",
        filePath: path.relative(rootDirectory, sourceFile.fileName),
        sourceFile,
        declaration,
    };
}

export function discoverModules(program: ts.Program, rootDirectory: string): ModuleGraphNode[] {
    const modules: ModuleGraphNode[] = [];
    const sourceFiles = program.getSourceFiles().filter((sourceFile) => {
        const filePath = path.resolve(sourceFile.fileName);
        return filePath.endsWith(".module.ts") && belongsToSourceDirectories(filePath, rootDirectory);
    });
    for (const sourceFile of sourceFiles) {
        const declarations = getModuleClasses(sourceFile);

        for (const declaration of declarations) {
            modules.push(createModuleNode(declaration, sourceFile, rootDirectory, modules.length));
        }
    }
    return modules;
}
