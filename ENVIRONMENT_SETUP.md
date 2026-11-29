# Complete AI Investigation & Development Environment Setup

This document records the complete setup, configuration, verification results, and operational workflows for the AI-assisted software investigation, reverse-engineering, and clean-room application development environment on Windows.

---

## 1. System Inventory & Tool Manifest

| Component | Version | Installation Path | Role |
| :--- | :--- | :--- | :--- |
| **Node.js** | `v24.19.0` | `C:\Program Files\nodejs\node.exe` | JavaScript / TypeScript runtime & MCP host |
| **npm** | `11.17.0` | `C:\Program Files\nodejs\npm.cmd` | Package manager |
| **Craft Anything Desktop** | `0.6.1` | `C:\Program Files\Craft Anything\craft-anything.exe`<br>`C:\Program Files\Craft Anything\craft-anything-cli.exe` | Software inspection, process observation & evidence tracking |
| **REA (Reverse Engineer Anything)** | `6.10.1` | `C:\Users\Nandu Naidu\AppData\Local\npm-cache\_npx\af752b90495482d7\node_modules\rea-agents` | Reverse engineering orchestration & multi-engine analysis |
| **Ghidra Engine** | `12.1.4` (12.2 compatibility) | `C:\Users\Nandu Naidu\AppData\Roaming\craft-anything\engines\ghidra\ghidra_12.1.4_PUBLIC` | Headless decompiler, disassembler, and symbol analysis |
| **Java JDK 21** | `21.0.12.1+1` | `C:\Users\Nandu Naidu\AppData\Roaming\craft-anything\engines\jdk\jdk-21.0.12.1+1` | 64-bit JDK powering Ghidra native analysis |
| **System JDK 17** | `17.0.20.101` | `C:\Program Files\Microsoft\jdk-17.0.20.101-hotspot\` | Microsoft OpenJDK distribution |
| **Playwright MCP** | `@playwright/mcp@latest` | `C:\Program Files\nodejs\npx.cmd -y @playwright/mcp@latest` | Headless browser automation, DOM traversal, and page capture |
| **Playwright Browsers** | Chromium 1255 | `%LOCALAPPDATA%\ms-playwright\chromium-1255` | Standalone Chromium browser binaries |
| **Chrome DevTools MCP** | `chrome-devtools-mcp@latest` | `C:\Program Files\nodejs\npx.cmd -y chrome-devtools-mcp@latest` | Deep DevTools protocol access, performance profiling, DOM evaluation |

---

## 2. Antigravity MCP Server Configuration

Configuration file location:
`C:\Users\Nandu Naidu\.gemini\config\mcp_config.json`

*(A safety backup was preserved at `C:\Users\Nandu Naidu\.gemini\config\mcp_config.json.backup_20261129_122112`)*

```json
{
  "mcpServers": {
    "craft-anything": {
      "command": "C:\\Program Files\\Craft Anything\\craft-anything-cli.exe",
      "args": [
        "mcp",
        "--all-tools"
      ]
    },
    "playwright": {
      "command": "C:\\Program Files\\nodejs\\npx.cmd",
      "args": [
        "-y",
        "@playwright/mcp@latest"
      ]
    },
    "chrome-devtools": {
      "command": "C:\\Program Files\\nodejs\\npx.cmd",
      "args": [
        "-y",
        "chrome-devtools-mcp@latest"
      ]
    },
    "blender-mcp": {
      "command": "uvx",
      "args": [
        "mcp-for-blender"
      ],
      "env": {
        "BLENDER_HOST": "localhost",
        "BLENDER_PORT": "9876"
      }
    },
    "rea": {
      "command": "C:\\Program Files\\nodejs\\node.exe",
      "args": [
        "C:\\Users\\Nandu Naidu\\AppData\\Local\\npm-cache\\_npx\\af752b90495482d7\\node_modules\\rea-agents\\scripts\\rea.mjs",
        "mcp"
      ],
      "env": {
        "GHIDRA_INSTALL_DIR": "C:\\Users\\Nandu Naidu\\AppData\\Roaming\\craft-anything\\engines\\ghidra\\ghidra_12.1.4_PUBLIC",
        "JAVA_HOME": "C:\\Users\\Nandu Naidu\\AppData\\Roaming\\craft-anything\\engines\\jdk\\jdk-21.0.12.1+1"
      }
    }
  }
}
```

---

## 3. Integration Verification Results

### 3.1. REA (Reverse Engineer Anything) & Ghidra Verification
- **Catalog Discovery**: REA MCP server initialized over stdio and exposed **263 tools** covering native deconstruction, JavaScript analysis, and runtime observation.
- **Ghidra Provider Inspection**: Passed all 10 verification checks:
  - Configuration: `true`
  - Platform / Architecture: `win32 / x64`
  - Installation properties: `true`
  - Headless launcher: `analyzeHeadless.bat` (`true`)
  - Native decompiler: `decompile.exe` (`true`)
  - Java runtime: `JDK 21.0.12.1` (`true`)
  - Native authority: `true`
  - Temp directory: `true`
- **Binary Analysis Call**:
  - `open_binary` tested with Ghidra provider on `C:\Windows\System32\cmd.exe`.
  - Output verified:
    ```json
    {
      "path": "C:\\Windows\\System32\\cmd.exe",
      "sha256": "97ac98b1a92c286054cce55239cfccdfc23a5517bd07fe693072c9ca96c7dabb",
      "kind": "executable",
      "format": "pe",
      "architecture": "x86_64"
    }
    ```

### 3.2. Craft Anything MCP
- **Health check**: `settings_show` executed and confirmed healthy local settings at `C:\Users\Nandu Naidu\AppData\Roaming\craft-anything\config.toml`.

### 3.3. Playwright MCP
- **Tool call**: `browser_tabs` executed successfully.
- **Browser navigation**: `browser_navigate` navigated to `http://localhost:5173`.
- **DOM & JS Evaluation**: `browser_evaluate` executed in-page JavaScript and returned page metadata, headings, and button lists.

### 3.4. Chrome DevTools MCP
- **Tool call**: `list_pages` connected to active pages.
- **Page navigation**: `navigate_page` loaded target local application.
- **Script execution**: `evaluate_script` evaluated `() => document.title` inside the target page context.

---

## 4. Reusable Antigravity Workflows & Skills

The following 5 reusable skills are installed in `C:\Users\Nandu Naidu\.gemini\config\skills\`:

1. **`website-investigation`** (`C:\Users\Nandu Naidu\.gemini\config\skills\website-investigation\SKILL.md`)
   - Structured methodology for profiling target websites using Playwright, Chrome DevTools, and Craft Anything.
   - Extracts typography, colors, responsive breakpoints, network request contracts, and client-side JavaScript algorithms.
2. **`cleanroom-frontend`** (`C:\Users\Nandu Naidu\.gemini\config\skills\cleanroom-frontend\SKILL.md`)
   - Guidelines for building complete, modern React/TypeScript/Tailwind user interfaces from technical blueprints.
   - Strict adherence to clean-room engineering with no proprietary code contamination.
3. **`independent-backend`** (`C:\Users\Nandu Naidu\.gemini\config\skills\independent-backend\SKILL.md`)
   - Patterns for creating autonomous Node.js/Express or Python services that fulfill API contracts without third-party reliance.
4. **`authorized-software-analysis`** (`C:\Users\Nandu Naidu\.gemini\config\skills\authorized-software-analysis\SKILL.md`)
   - Step-by-step procedures for ethical deconstruction of native binaries, DLLs, and APKs using REA and Ghidra.
5. **`automated-testing`** (`C:\Users\Nandu Naidu\.gemini\config\skills\automated-testing\SKILL.md`)
   - Multi-layer testing suite covering visual screenshot comparisons, responsive layout regression, input/output validation, and API contract assertions.

In addition, the official **`reverse-engineer-anything`** skill with full documentation and reference guides is registered in `C:\Users\Nandu Naidu\.gemini\config\skills\reverse-engineer-anything\`.

---

## 5. Primary Architecture Roles

- **Antigravity**: Primary cognitive, reasoning, and coding agent.
- **REA + Ghidra**: In-depth binary analysis and reverse-engineering provider.
- **Playwright & Chrome DevTools**: Live browser inspection, DOM extraction, and automated testing engines.
- **Craft Anything**: Application forensic investigation and evidence-backed verification provider.
