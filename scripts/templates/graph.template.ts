import type { ModuleGraphEdge, ModuleGraphNode } from "../types/graph";

type GraphTemplateNode = Pick<ModuleGraphNode, "id" | "name" | "filePath">;

function serializeGraphData(nodes: GraphTemplateNode[], edges: ModuleGraphEdge[]): string {
    return JSON.stringify(
        {
            nodes: nodes.map((node) => ({
                data: { id: node.id, label: node.name, filePath: node.filePath },
            })),
            edges: edges.map((edge) => ({
                data: { id: `${edge.source}->${edge.target}`, source: edge.source, target: edge.target },
            })),
        },
        null,
        2,
    ).replace(/</g, "\\u003c");
}

// eslint-disable-next-line max-lines-per-function
export function createModuleGraphTemplate(
    nodes: GraphTemplateNode[],
    edges: ModuleGraphEdge[],
    cytoscapeSource: string,
): string {
    const graphData = serializeGraphData(nodes, edges);
    return `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>NestJS Module Graph</title>

    <style>
        * {
            box-sizing: border-box;
        }

        body {
            margin: 0;
            font-family: Arial, sans-serif;
            background: #111827;
            color: #f9fafb;
        }

        header {
            padding: 16px 24px;
            border-bottom: 1px solid #374151;
        }

        header h1 {
            margin: 0;
            font-size: 20px;
        }

        main {
            display: flex;
            height: calc(100vh - 65px);
        }

        #graph {
            flex: 1;
            min-width: 0;
        }

        #details {
            width: 280px;
            padding: 20px;
            border-left: 1px solid #374151;
            background: #1f2937;
        }

        #details h2 {
            margin-top: 0;
            font-size: 16px;
        }

        #details p {
            color: #9ca3af;
            font-size: 13px;
            overflow-wrap: anywhere;
        }
    </style>
</head>

<body>
    <header>
        <h1>NestJS Module Graph</h1>
    </header>

    <main>
        <div id="graph"></div>

        <aside id="details">
            <h2>Module details</h2>
            <p>Select a module to see its information.</p>
        </aside>
    </main>

    <script>
        ${cytoscapeSource}
    </script>

    <script>
        const graphData = ${graphData};

        const cy = cytoscape({
            container: document.getElementById("graph"),
            elements: [
                ...graphData.nodes,
                ...graphData.edges,
            ],
            layout: {
                name: "cose",
                animate: false,
                padding: 40,
            },
            style: [
                {
                    selector: "node",
                    style: {
                        "background-color": "#2563eb",
                        "label": "data(label)",
                        "color": "#ffffff",
                        "text-valign": "center",
                        "text-halign": "center",
                        "font-size": 12,
                        "text-wrap": "wrap",
                        "text-max-width": 120,
                        "width": 130,
                        "height": 55,
                        "shape": "round-rectangle",
                    },
                },
                {
                    selector: "edge",
                    style: {
                        "width": 2,
                        "line-color": "#6b7280",
                        "target-arrow-color": "#6b7280",
                        "target-arrow-shape": "triangle",
                        "curve-style": "bezier",
                    },
                },
                {
                    selector: "node:selected",
                    style: {
                        "background-color": "#0891b2",
                        "border-width": 3,
                        "border-color": "#67e8f9",
                    },
                },
            ],
        });

        cy.on("tap", "node", (event) => {
            const node = event.target.data();
            const details = document.getElementById("details");

            details.replaceChildren();

            const title = document.createElement("h2");
            title.textContent = node.label;

            const path = document.createElement("p");
            path.textContent = node.filePath;

            details.append(title, path);
        });
    </script>
</body>
</html>`;
}
