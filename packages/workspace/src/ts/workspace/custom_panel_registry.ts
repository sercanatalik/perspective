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

/**
 * Configuration for a custom panel within a Perspective workspace.
 *
 * `component_type` is the registry key that maps to a `CustomPanelDefinition`.
 * `props` carries arbitrary, JSON-serializable data forwarded to the component.
 */
export interface CustomPanelConfig {
    /** Unique key identifying which registered component to render. */
    component_type: string;
    /** Display title for the panel tab. Falls back to `component_type`. */
    title?: string;
    /** Arbitrary, JSON-serializable props forwarded to the component. */
    props?: Record<string, unknown>;
    /**
     * Lifecycle callback invoked when the panel is attached to the DOM.
     * Must return a cleanup function that will be called on unmount.
     * This is set internally by the registry — users should not set it directly.
     * @internal
     */
    onMount?: (
        container: HTMLElement,
        config: CustomPanelConfig,
    ) => (() => void) | undefined;
}

/**
 * Defines a custom panel component that can be registered with the workspace.
 *
 * The `mount` function receives the DOM container element and the panel config,
 * and should render the component into the container. It must return a cleanup
 * function that unmounts/destroys the component.
 */
export interface CustomPanelDefinition {
    /** Human-readable name shown in menus. */
    name: string;
    /** Mount the component. Return an unmount/cleanup function. */
    mount: (
        container: HTMLElement,
        config: CustomPanelConfig,
    ) => (() => void) | undefined;
}

/**
 * Global registry mapping `component_type` keys to their `CustomPanelDefinition`s.
 */
const _registry = new Map<string, CustomPanelDefinition>();

/**
 * Register a custom panel type so it can be instantiated by the workspace.
 *
 * @example
 * ```ts
 * registerCustomPanel("my-chart", {
 *     name: "My Chart",
 *     mount(container, config) {
 *         const root = ReactDOM.createRoot(container);
 *         root.render(<MyChart {...config.props} />);
 *         return () => root.unmount();
 *     },
 * });
 * ```
 */
export function registerCustomPanel(
    componentType: string,
    definition: CustomPanelDefinition,
) {
    _registry.set(componentType, definition);
}

/**
 * Retrieve a registered custom panel definition.
 */
export function getCustomPanelDefinition(
    componentType: string,
): CustomPanelDefinition | undefined {
    return _registry.get(componentType);
}

/**
 * Get all registered custom panel types.
 */
export function getRegisteredCustomPanels(): Map<string, CustomPanelDefinition> {
    return new Map(_registry);
}
