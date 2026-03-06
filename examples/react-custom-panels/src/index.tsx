// ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
// ┃ ██████ ██████ ██████       █      █      █      █      █ █▄  ▀███ █       ┃
// ┃ ▄▄▄▄▄█ █▄▄▄▄▄ ▄▄▄▄▄█  ▀▀▀▀▀█▀▀▀▀▀ █ ▀▀▀▀▀█ ████████▌▐███ ███▄  ▀█ █ ▀▀▀▀▀ ┃
// ┃ █▀▀▀▀▀ █▀▀▀▀▀ █▀██▀▀ ▄▄▄▄▄ █ ▄▄▄▄▄█ ▄▄▄▄▄█ ████████▌▐███ █████▄   █ ▄▄▄▄▄ ┃
// ┃ █      ██████ █  ▀█▄       █ ██████      █      ███▌▐███ ███████▄ █       ┃
// ┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
// ┃ Copyright (c) 2017, the Perspective Authors.                              ┃
// ┃ ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌ ┃
// ┃ This file is part of the Perspective library, distributed under the terms ┃
// ┃ of the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0). ┃
// ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

// Perspective bootstrap
import perspective from "@perspective-dev/client";
import perspective_viewer from "@perspective-dev/viewer";
import "@perspective-dev/workspace";
import "@perspective-dev/viewer-datagrid";
import "@perspective-dev/viewer-d3fc";

import * as React from "react";
import { createRoot } from "react-dom/client";
import {
    PerspectiveWorkspace,
    registerReactCustomPanel,
} from "@perspective-dev/react";

import "@perspective-dev/viewer/dist/css/themes.css";
import "@perspective-dev/workspace/dist/css/pro.css";
import "./index.css";

import type { PerspectiveWorkspaceConfig } from "@perspective-dev/workspace";

import SUPERSTORE_ARROW from "superstore-arrow/superstore.lz4.arrow";
import SERVER_WASM from "@perspective-dev/server/dist/wasm/perspective-server.wasm";
import CLIENT_WASM from "@perspective-dev/viewer/dist/wasm/perspective-viewer.wasm";

// Import custom panel components
import { SummaryPanel } from "./custom_panels/SummaryPanel";
import { NotesPanel } from "./custom_panels/NotesPanel";

// -------------------------------------------------------------------
// Step 1: Register custom panel types before rendering.
//
// Each call maps a `component_type` string to a React component.
// The workspace will use this registry to mount/unmount panels.
// -------------------------------------------------------------------

registerReactCustomPanel("summary", "Summary Dashboard", SummaryPanel);
registerReactCustomPanel("notes", "Notes", NotesPanel);

// -------------------------------------------------------------------
// Step 2: Initialize Perspective WASM engine
// -------------------------------------------------------------------

await Promise.all([
    perspective.init_server(fetch(SERVER_WASM)),
    perspective_viewer.init_client(fetch(CLIENT_WASM)),
]);

const WORKER = await perspective.worker();

// Load sample data
const resp = await fetch(SUPERSTORE_ARROW);
const buffer = await resp.arrayBuffer();
await WORKER.table(buffer, { name: "superstore" });

// -------------------------------------------------------------------
// Step 3: Define initial layout mixing viewers and custom panels
// -------------------------------------------------------------------

const INITIAL_LAYOUT: PerspectiveWorkspaceConfig = {
    sizes: [],
    detail: {
        main: {
            type: "split-area",
            orientation: "horizontal",
            sizes: [0.6, 0.4],
            children: [
                {
                    type: "tab-area",
                    currentIndex: 0,
                    widgets: ["viewer-1"],
                },
                {
                    type: "tab-area",
                    currentIndex: 0,
                    widgets: [],
                },
            ],
        },
    },
    viewers: {
        "viewer-1": {
            table: "superstore",
            plugin: "Datagrid",
            group_by: ["State"],
            columns: ["Sales", "Profit"],
        },
    },
    // Custom panels are restored after the main layout.
    // They dock into the workspace alongside viewers.
    custom_panels: {
        "summary-1": {
            component_type: "summary",
            title: "Dashboard Summary",
            props: {
                heading: "Superstore Overview",
                description:
                    "Custom React panel living side-by-side with Perspective viewers.",
            },
        },
    },
};

// -------------------------------------------------------------------
// Step 4: React application
// -------------------------------------------------------------------

const App: React.FC = () => {
    const workspaceRef = React.useRef<any>();
    const [layout, setLayout] =
        React.useState<PerspectiveWorkspaceConfig>(INITIAL_LAYOUT);

    const onLayoutUpdate = (newLayout: PerspectiveWorkspaceConfig) => {
        console.log("Layout updated", newLayout);
        setLayout(newLayout);
    };

    const addSummaryPanel = async () => {
        const el = workspaceRef.current;
        if (el) {
            await el.addCustomPanel({
                component_type: "summary",
                title: "New Summary",
                props: { heading: "Added at Runtime" },
            });
        }
    };

    const addNotesPanel = async () => {
        const el = workspaceRef.current;
        if (el) {
            await el.addCustomPanel({
                component_type: "notes",
                title: "My Notes",
                props: { placeholder: "Write your observations..." },
            });
        }
    };

    return (
        <div className="container">
            <div className="toolbar">
                <button onClick={addSummaryPanel}>+ Summary Panel</button>
                <button onClick={addNotesPanel}>+ Notes Panel</button>
            </div>
            <PerspectiveWorkspace
                ref={workspaceRef}
                client={WORKER}
                layout={layout}
                onLayoutUpdate={onLayoutUpdate}
            />
        </div>
    );
};

createRoot(document.getElementById("root")!).render(<App />);
