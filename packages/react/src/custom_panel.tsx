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
import * as ReactDOM from "react-dom/client";
import type {
    CustomPanelConfig,
    CustomPanelDefinition,
} from "@perspective-dev/workspace";
import { registerCustomPanel } from "@perspective-dev/workspace";

/**
 * Register a React component as a custom panel type in the workspace.
 *
 * This is a convenience wrapper around `registerCustomPanel()` that handles
 * React 18+ `createRoot` / `unmount` lifecycle automatically.
 *
 * @param componentType - Unique key identifying this panel type.
 * @param name - Human-readable display name.
 * @param Component - The React component to render. Receives `config.props`
 *   as its props plus a `panelConfig` prop with the full panel config.
 *
 * @example
 * ```tsx
 * function NotesPanel({ text }: { text: string }) {
 *     return <div>{text}</div>;
 * }
 *
 * registerReactCustomPanel("notes", "Notes Panel", NotesPanel);
 *
 * // Later, in the workspace:
 * workspace.addCustomPanel({
 *     component_type: "notes",
 *     title: "My Notes",
 *     props: { text: "Hello world" },
 * });
 * ```
 */
export function registerReactCustomPanel<
    P extends Record<string, unknown> = Record<string, unknown>,
>(
    componentType: string,
    name: string,
    Component: React.ComponentType<P & { panelConfig: CustomPanelConfig }>,
) {
    const definition: CustomPanelDefinition = {
        name,
        mount(container: HTMLElement, config: CustomPanelConfig) {
            const root = ReactDOM.createRoot(container);
            const props = (config.props ?? {}) as P;
            root.render(
                React.createElement(Component, {
                    ...props,
                    panelConfig: config,
                } as P & { panelConfig: CustomPanelConfig }),
            );
            return () => root.unmount();
        },
    };

    registerCustomPanel(componentType, definition);
}
