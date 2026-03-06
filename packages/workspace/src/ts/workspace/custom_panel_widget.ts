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

import { Widget } from "@lumino/widgets";
import { Message } from "@lumino/messaging";
import type { CustomPanelConfig } from "./custom_panel_registry";

/**
 * A Lumino widget that hosts a user-defined component (e.g. a React component)
 * within the Perspective workspace dock panel. Unlike PerspectiveViewerWidget,
 * this widget does not wrap a `<perspective-viewer>` — it provides a plain DOM
 * container and invokes user-supplied mount/unmount lifecycle callbacks.
 */
export class CustomPanelWidget extends Widget {
    private _config: CustomPanelConfig;
    private _container: HTMLElement;
    private _title_label: string;
    private _unmount?: () => void;

    constructor(config: CustomPanelConfig) {
        const node = document.createElement("div");
        node.classList.add("workspace-widget");

        const container = document.createElement("div");
        container.classList.add("custom-panel-container");
        container.style.width = "100%";
        container.style.height = "100%";
        container.style.overflow = "auto";
        node.appendChild(container);

        super({ node });
        this._config = config;
        this._container = container;
        this._title_label = config.title ?? config.component_type;
        this.title.label = this._title_label;
        this.title.closable = true;
    }

    /** The component type identifier used for serialization. */
    get componentType(): string {
        return this._config.component_type;
    }

    /** The DOM element where the user component should render into. */
    get container(): HTMLElement {
        return this._container;
    }

    get name(): string {
        return this._title_label;
    }

    /** Serializes this custom panel for workspace save/restore. */
    save(): CustomPanelConfig {
        return { ...this._config };
    }

    /** Restores this custom panel from a serialized config. */
    restore(config: CustomPanelConfig) {
        this._config = { ...config };
        this._title_label = config.title ?? config.component_type;
        this.title.label = this._title_label;
    }

    protected onAfterAttach(msg: Message) {
        super.onAfterAttach(msg);
        this._mount();
    }

    protected onBeforeDetach(msg: Message) {
        this._doUnmount();
        super.onBeforeDetach(msg);
    }

    onCloseRequest(msg: Message) {
        this._doUnmount();
        super.onCloseRequest(msg);
    }

    private _mount() {
        if (this._config.onMount) {
            this._unmount = this._config.onMount(this._container, this._config);
        }
    }

    private _doUnmount() {
        if (this._unmount) {
            this._unmount();
            this._unmount = undefined;
        }
    }
}
