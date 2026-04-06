# OpenCode Copy Fix

VS Code extension to enable automatic clipboard copying in OpenCode.

## Problem

OpenCode (a modified version of VS Code / code-server) has an issue where automatic clipboard copying doesn't work reliably. This extension provides a workaround solution.

## How It Works

The extension monitors a specific file and automatically copies its content to the clipboard:

- **Create**: When the file is created, its content is copied to clipboard
- **Modify**: When the file is modified, the updated content is copied to clipboard
- **Polling**: Falls back to polling every 500ms for reliability

## Requirements

- **OpenCode** (modified version of VS Code - currently in development)

## Configuration

Configure in VS Code settings (`settings.json`):

```json
{
  "autoClipboard.filePath": "~/.local/share/opencode/clip-board.txt",
  "autoClipboard.pollInterval": 500
}
```

| Setting | Default | Description |
|---------|---------|-------------|
| `autoClipboard.filePath` | `~/.local/share/opencode/clip-board.txt` | Path to the file to monitor |
| `autoClipboard.pollInterval` | `500` | Polling interval in milliseconds (minimum 500ms) |

## Installation

1. Install the `.vsix` extension in OpenCode:
   - Press `Ctrl+Shift+P` → "Install from VSIX"
   - Select the `opencode-copy-fix-0.0.1.vsix` file

2. Configure the file path in settings

3. Create or modify the monitored file to test

## Usage

1. Set the `autoClipboard.filePath` to your desired file location
2. Write text to that file - the content will automatically be copied to clipboard
3. Any subsequent changes to the file will update the clipboard

**Note**: OpenCode must be configured to write to the monitored file for the clipboard to be updated.

## Development

Debug mode is available by editing `extension.js`:

```javascript
const DEBUG = true;  // Change to true to see debug notifications
```

## License

MIT