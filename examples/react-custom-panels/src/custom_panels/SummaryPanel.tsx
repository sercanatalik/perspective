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

import * as React from "react";
import type { CustomPanelConfig } from "@perspective-dev/workspace";

interface SummaryPanelProps {
    heading?: string;
    description?: string;
    panelConfig: CustomPanelConfig;
}

/**
 * A simple summary/dashboard card panel. Demonstrates how a custom React
 * component can live alongside `<perspective-viewer>` widgets in a workspace.
 */
export function SummaryPanel({ heading, description }: SummaryPanelProps) {
    const [count, setCount] = React.useState(0);

    return (
        <div style={{ padding: 24, fontFamily: "sans-serif" }}>
            <h2 style={{ margin: "0 0 8px" }}>{heading ?? "Summary"}</h2>
            <p style={{ color: "#666", margin: "0 0 16px" }}>
                {description ??
                    "This is a custom React panel rendered inside the Perspective workspace."}
            </p>
            <div
                style={{
                    display: "flex",
                    gap: 16,
                    flexWrap: "wrap",
                }}
            >
                <div
                    style={{
                        background: "#f0f4ff",
                        borderRadius: 8,
                        padding: 16,
                        minWidth: 120,
                        textAlign: "center",
                    }}
                >
                    <div style={{ fontSize: 28, fontWeight: 700 }}>{count}</div>
                    <div style={{ fontSize: 12, color: "#888" }}>
                        Click Count
                    </div>
                </div>
                <button
                    onClick={() => setCount((c) => c + 1)}
                    style={{
                        padding: "8px 16px",
                        borderRadius: 6,
                        border: "1px solid #ccc",
                        cursor: "pointer",
                        alignSelf: "center",
                    }}
                >
                    Increment
                </button>
            </div>
        </div>
    );
}
