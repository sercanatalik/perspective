# CLAUDE.md — AI Assistant Guide for Perspective

## Project Overview

Perspective is an interactive analytics and data visualization component for large and streaming datasets, maintained under the OpenJS Foundation (Apache 2.0 license). It is a polyglot monorepo combining C++ (core engine), Rust (bindings and WASM compilation), TypeScript/JavaScript (web UI), and Python (PyO3 bindings).

**Current version:** 4.2.0

## Repository Structure

```
perspective/
├── rust/                       # Rust crates (core of the build)
│   ├── perspective/            # Main analytics engine crate
│   ├── perspective-client/     # Protocol buffer definitions & client logic
│   ├── perspective-server/     # Server implementations
│   ├── perspective-js/         # JavaScript/WebAssembly bindings
│   ├── perspective-python/     # Python bindings (PyO3)
│   ├── perspective-viewer/     # Web component UI (Custom Elements)
│   ├── bundle/                 # Bundle utilities
│   ├── lint/                   # Rust lint configuration
│   └── metadata/               # Crate metadata
├── packages/                   # JavaScript/TypeScript packages
│   ├── cli/                    # CLI tooling
│   ├── jupyterlab/             # JupyterLab extension
│   ├── react/                  # React bindings
│   ├── viewer-datagrid/        # Datagrid plugin for viewer
│   ├── viewer-d3fc/            # D3FC chart plugin for viewer
│   ├── viewer-openlayers/      # OpenLayers map plugin for viewer
│   └── workspace/              # Multi-viewer workspace component
├── tools/                      # Build scripts & test utilities
│   ├── scripts/                # Build/test/lint orchestration (Node.js)
│   ├── test/                   # Playwright test config & utilities
│   └── esbuild-plugin/         # Custom esbuild plugin
├── examples/                   # 18 example projects
├── docs/                       # Docusaurus-based documentation
├── Cargo.toml                  # Rust workspace root
├── package.json                # pnpm workspace root
├── pnpm-workspace.yaml         # pnpm workspace config with dependency catalog
└── rust-toolchain.toml         # Rust nightly toolchain pinning
```

## Languages and Toolchain

| Language       | Purpose                                  | Key Config                |
|----------------|------------------------------------------|---------------------------|
| **Rust**       | Core engine, WASM, Python/JS bindings    | `Cargo.toml`, `rust-toolchain.toml` |
| **C++**        | Vendored analytics engine dependencies   | CMakeLists, `.clang-format`, `.clang-tidy` |
| **TypeScript** | Web components, React bindings, CLI      | `package.json`, `tsconfig.json` |
| **Python**     | PyO3 bindings, Jupyter integration       | `rust/perspective-python/` |

### Pinned Versions

- **Rust toolchain:** nightly-2026-01-01
- **Emscripten:** 4.0.9 (auto-installed via `pnpm install`)
- **LLVM:** 17.0.6
- **Node.js:** >=16, <23
- **Python:** 3.11+
- **Pyodide:** 0.29.3
- **CMake:** >=3.29.5

## Build Commands

All builds are orchestrated through pnpm. First-time setup requires `pnpm run setup` which generates a `.perspectiverc` configuration file.

```bash
pnpm install              # Install deps (also installs Emscripten + Playwright)
pnpm run setup            # Interactive setup (configures JS/Python build targets)
pnpm run build            # Build all configured targets
pnpm run build_js         # Build JavaScript/WASM only
pnpm run build_python     # Build Python only
pnpm run clean            # Clean build artifacts
```

**Package manager:** Only `pnpm` is allowed (enforced via preinstall script).

## Testing

```bash
pnpm run test             # Run all tests (builds test suite first)
pnpm run test_js          # JavaScript tests only (Playwright + Node.js)
pnpm run test_python      # Python tests only (pytest + Playwright)
pnpm run test:jupyter     # JupyterLab-specific tests
pnpm run bench            # Run benchmarks (outputs benchmark.arrow)
```

- **JavaScript tests** use [Playwright](https://playwright.dev/) for browser testing and Node.js for `@perspective-dev/client` unit tests.
- **Python tests** use pytest with Playwright for browser testing.
- **Rust tests** use the standard `cargo test` framework.
- To update Playwright snapshots: `pnpm run test --update-snapshots`

## Linting and Formatting

```bash
pnpm run lint             # Run all linters
pnpm run fix              # Auto-fix lint issues
pnpm run prepush          # Full pre-push validation (lint + build checks)
```

### Formatters by Language

- **JavaScript/TypeScript/Markdown:** Prettier (config: `.prettierrc.json`, tab width 4)
- **Rust:** rustfmt via nightly toolchain (config: `rustfmt.toml`)
- **C++:** clang-format (config: `.clang-format`)

### Linters

- **C++:** clang-tidy (config: `.clang-tidy`) — modernize, performance, readability, bugprone checks
- **JavaScript/TypeScript:** ESLint (workspace-based config)

### Git Hooks

- **Husky** pre-push hook runs `pnpm run prepush` (lint + build verification)

## Key Architectural Concepts

### Data Flow

1. **C++ core engine** — vendored analytical computation library
2. **Rust `perspective` crate** — wraps C++ engine, provides the core API
3. **`perspective-server`** — server-side hosting of Perspective tables
4. **`perspective-client`** — protobuf-based client protocol
5. **`perspective-js`** — WASM compilation of the engine for browsers
6. **`perspective-viewer`** — Web Component (Custom Element) UI
7. **Plugin packages** — datagrid, d3fc charts, OpenLayers maps
8. **`perspective-python`** — PyO3 bindings exposing the Rust engine to Python

### Compilation Targets

- **wasm32-unknown-unknown** — Browser WebAssembly (via wasm-bindgen)
- **wasm32-unknown-emscripten** — Emscripten-based WebAssembly
- **Native** — Platform-specific Rust binaries (Linux, macOS, Windows)
- **Python wheels** — Built via Maturin/PyO3 for CPython and Pyodide

### Web Components

The viewer and its plugins are framework-agnostic **Custom Elements**. The `packages/react` package provides React wrappers. `packages/workspace` provides a multi-viewer layout manager.

## Coding Conventions

### General

- This project uses **Apache License 2.0**. All source files include the license header.
- Commits must be **signed** (`-s` flag) per DCO policy.
- PRs require an associated approved GitHub Issue.
- AI-assisted contributions **must be disclosed** in the PR description.

### Rust

- Uses **nightly** Rust features — `rustfmt.toml` enables unstable formatting options.
- Profile settings: `panic = "abort"`, aggressive size optimization (`opt-level = "z"` in release).
- Workspace members use `[patch.crates-io]` for local path dependencies.

### JavaScript/TypeScript

- ES modules (`"type": "module"` in package.json).
- Prettier with 4-space indentation.
- pnpm workspaces with a dependency catalog in `pnpm-workspace.yaml`.

### C++

- Follows the project's `.clang-format` style (detailed configuration).
- clang-tidy enforces modernize-*, performance-*, readability-*, and bugprone-* checks.

### Python

- Python 3.11+ required.
- Dependencies listed in `rust/perspective-python/requirements.txt`.
- Wheels built with Maturin.

## CI/CD

CI runs via GitHub Actions (`.github/workflows/build.yaml`). The pipeline includes:

1. **lint_and_docs** — linting and documentation generation
2. **build_js** — WebAssembly and JavaScript compilation
3. **build_python** — Python wheels (Linux x86_64/ARM, macOS, Windows)
4. **build_and_test_rust** — Rust compilation and testing
5. **test_js / test_python** — Full test suites
6. **benchmark_js / benchmark_python** — Performance benchmarks
7. **publish** — Release artifacts (on tags or master)

**Platforms tested:** Ubuntu 22.04 (x86_64, ARM), macOS 14 (aarch64), Windows 2025

## Working with Examples

```bash
pnpm run start blocks     # Run the "blocks" example
```

Examples are in `examples/` and cover: esbuild, webpack, Python (aiohttp, starlette, tornado), Rust (axum), and more.

## Important Notes for AI Assistants

- **Do not modify vendored C++ code** without understanding the upstream implications.
- **Rust nightly is required** — the project relies on unstable features. Do not suggest switching to stable.
- **Emscripten version is critical** — deviating from the pinned version (4.0.9) causes hard-to-debug build failures.
- **pnpm only** — npm and yarn are explicitly blocked.
- **Run `pnpm run lint` before submitting changes** to ensure formatting compliance across all languages.
- **Snapshot tests exist** — UI changes may require updating Playwright snapshots with `--update-snapshots`.
- **Cross-language changes are common** — a feature may touch Rust, TypeScript, and Python simultaneously. Understand the data flow before making changes.
- **The `.perspectiverc` file** controls which build targets are active. If builds seem to skip components, re-run `pnpm run setup`.
