# Specification: Auto-Clipboard Sync Extension for code-server

## 1. Objective
Develop a VS Code extension (compatible with `code-server` / VS Code Web) that monitors a specific file. The behavior must be:
- If the file does not exist, the extension waits for its creation.
- If the file exists, it waits for any content changes.
- Upon creation or modification, the extension reads the file content and copies it to the system clipboard.

## 2. Default Configuration
The extension must register the following settings in the `contributes.configuration` section of `package.json`:
* `autoClipboard.filePath`: 
    * **Default**: `~/.local/share/opencode/clip-board.txt`
    * **Description**: The absolute or relative path to the file to be monitored.
* `autoClipboard.debug`: 
    * **Default**: `false`
    * **Description**: When enabled, shows VS Code notifications during file events and clipboard actions.

## 3. Implementation Details (VS Code API)
The agent must use native VS Code APIs to ensure compatibility with remote/web environments. **Avoid using Node.js `fs` or `chokidar`**, as they may fail in virtualized filesystems.

### 3.1. File Monitoring (File Watcher)
* **API**: `vscode.workspace.createFileSystemWatcher(pattern)`
* **Logic**:
  - Resolve the home directory (`~`) if present in the path.
  - Create a watcher for the path defined in `autoClipboard.filePath`.
  - Listen to `onDidCreate` and `onDidChange` events.
  - **Dynamic Update**: Listen to `vscode.workspace.onDidChangeConfiguration`. If the `filePath` changes, the current watcher must be `disposed()` and a new one created for the new location.

### 3.2. Reading and Copying Content
* **File Access**: Use `vscode.workspace.fs.readFile(uri)`.
* **Clipboard API**: Use `vscode.env.clipboard.writeText(content)`.
  - *Note*: This API is mandatory for `code-server` as it bridges the remote server with the local browser's clipboard.
* **Flow**:
  1. Triggered by watcher event.
  2. Read file as `Uint8Array`.
  3. Convert to String.
  4. Copy to clipboard.

### 3.3. Debugging Features
* **API**: `vscode.window.showInformationMessage(message)`
* **Conditions**: Only execute if `autoClipboard.debug` is `true`.
* **Events**:
  - Notify when the file is detected (created/changed).
  - Notify once the content is successfully sent to the clipboard.
  - Notify if the file path is updated via settings.

## 4. Testing Suite (Spec Driven)
Implement integration tests using the VS Code Extension Testing environment:
* **Test Case 1 (Initialization)**: Verify that the watcher initializes with the default path `~/.local/share/opencode/clip-board.txt`.
* **Test Case 2 (Creation Event)**: Simulate file creation. Verify the extension reads the content and updates `vscode.env.clipboard.readText()`.
* **Test Case 3 (Modification Event)**: Update the file content. Verify the clipboard matches the new content.
* **Test Case 4 (Configuration Change)**: Update the `filePath` setting during runtime. Verify the old watcher is disposed and the new path is monitored.
* **Test Case 5 (Debug Toggle)**: Enable debug mode and verify that `showInformationMessage` is called during a file change event.

## 5. Environment Notes
- **Context**: The extension is intended for `code-server` (VS Code Web).
- **Permissions**: Ensure the extension handles cases where the browser might require user interaction for clipboard access, though `vscode.env.clipboard` usually abstracts this.