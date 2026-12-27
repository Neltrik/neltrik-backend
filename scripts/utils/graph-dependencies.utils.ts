import * as ts from "typescript";

import type { ModuleGraphEdge, ModuleGraphNode } from "../types/graph";

function unwrapExpression(expression: ts.Expression): ts.Expression {
    if (
        ts.isParenthesizedExpression(expression) ||
        ts.isAsExpression(expression) ||
        ts.isTypeAssertionExpression(expression) ||
        ts.isNonNullExpression(expression) ||
        ts.isSatisfiesExpression(expression)
    ) {
        return unwrapExpression(expression.expression);
    }
    return expression;
}

function isModuleDecorator(decorator: ts.Decorator): boolean {
    const expression = decorator.expression;
    return (
        ts.isCallExpression(expression) &&
        ts.isIdentifier(expression.expression) &&
        expression.expression.text === "Module"
    );
}

function getImportsProperty(metadata: ts.Expression): ts.PropertyAssignment | undefined {
    if (!ts.isObjectLiteralExpression(metadata)) {
        return undefined;
    }
    return metadata.properties.find(
        (property): property is ts.PropertyAssignment =>
            ts.isPropertyAssignment(property) && ts.isIdentifier(property.name) && property.name.text === "imports",
    );
}

function getModuleImports(declaration: ts.ClassDeclaration): ts.ArrayLiteralExpression | undefined {
    const decorators = ts.canHaveDecorators(declaration) ? ts.getDecorators(declaration) : undefined;
    const moduleDecorator = decorators?.find(isModuleDecorator);
    if (!moduleDecorator || !ts.isCallExpression(moduleDecorator.expression)) {
        return undefined;
    }
    const metadata = moduleDecorator.expression.arguments[0];
    if (!metadata) {
        return undefined;
    }
    const importsProperty = getImportsProperty(metadata);
    const initializer = importsProperty?.initializer;
    return initializer && ts.isArrayLiteralExpression(initializer) ? initializer : undefined;
}

function getForwardRefTarget(expression: ts.CallExpression): ts.Identifier | undefined {
    if (!ts.isIdentifier(expression.expression) || expression.expression.text !== "forwardRef") {
        return undefined;
    }
    const callback = expression.arguments[0];
    if (!callback || !ts.isArrowFunction(callback)) {
        return undefined;
    }
    const callbackBody = callback.body;
    if (!ts.isExpression(callbackBody)) {
        return undefined;
    }
    const body = unwrapExpression(callbackBody);
    return ts.isIdentifier(body) ? body : undefined;
}

function getModuleIdentifier(expression: ts.Expression): ts.Identifier | undefined {
    const unwrapped = unwrapExpression(expression);
    if (ts.isIdentifier(unwrapped)) {
        return unwrapped;
    }
    if (ts.isCallExpression(unwrapped)) {
        return getForwardRefTarget(unwrapped);
    }
    return undefined;
}

function resolveModuleDeclaration(identifier: ts.Identifier, checker: ts.TypeChecker): ts.ClassDeclaration | undefined {
    let symbol = checker.getSymbolAtLocation(identifier);
    if (!symbol) {
        return undefined;
    }
    if (symbol.flags & ts.SymbolFlags.Alias) {
        try {
            symbol = checker.getAliasedSymbol(symbol);
        } catch {
            return undefined;
        }
    }
    return symbol.declarations?.find((declaration): declaration is ts.ClassDeclaration =>
        ts.isClassDeclaration(declaration),
    );
}

function resolveModule(
    expression: ts.Expression,
    checker: ts.TypeChecker,
    moduleMap: Map<ts.ClassDeclaration, ModuleGraphNode>,
): ModuleGraphNode | undefined {
    const identifier = getModuleIdentifier(expression);
    if (!identifier) {
        return undefined;
    }
    const declaration = resolveModuleDeclaration(identifier, checker);
    return declaration ? moduleMap.get(declaration) : undefined;
}

export function discoverModuleDependencies(modules: ModuleGraphNode[], checker: ts.TypeChecker): ModuleGraphEdge[] {
    const moduleMap = new Map(modules.map((module) => [module.declaration, module]));
    const edges: ModuleGraphEdge[] = [];
    const edgeSet = new Set<string>();
    for (const module of modules) {
        const imports = getModuleImports(module.declaration);
        if (!imports) {
            continue;
        }
        for (const expression of imports.elements) {
            const dependency = resolveModule(expression, checker, moduleMap);
            if (!dependency) {
                continue;
            }
            const edgeKey = `${module.id}->${dependency.id}`;
            if (edgeSet.has(edgeKey)) {
                continue;
            }
            edgeSet.add(edgeKey);
            edges.push({ source: module.id, target: dependency.id });
        }
    }
    return edges;
}
