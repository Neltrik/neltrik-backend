import type * as ts from "typescript";

export interface ModuleGraphNode {
    id: string;
    name: string;
    filePath: string;
    sourceFile: ts.SourceFile;
    declaration: ts.ClassDeclaration;
}

export interface ModuleGraphEdge {
    source: string;
    target: string;
}

export interface ModuleGraph {
    nodes: ModuleGraphNode[];
    edges: ModuleGraphEdge[];
}
