// extension.js
const vscode = require('vscode');

// Development flag - set to true to see debug notifications
const DEBUG = false;

let fileWatcher = null;
let pollingInterval = null;
let lastFileContent = '';

/**
 * Resolve ~ to home directory
 */
function resolveHome(filePath) {
    if (filePath && filePath.startsWith('~')) {
        const os = require('os');
        return filePath.replace(/^~/, os.homedir());
    }
    return filePath;
}

/**
 * Get configuration values
 */
function getConfig() {
    const config = vscode.workspace.getConfiguration('autoClipboard');
    return {
        filePath: config.get('filePath', '~/.local/share/opencode/clip-board.txt'),
        pollInterval: config.get('pollInterval', 500)
    };
}

/**
 * Show debug message only when DEBUG is true
 */
function showDebugMessage(message) {
    if (DEBUG) {
        vscode.window.showInformationMessage(`[AutoClipboard] ${message}`);
    }
    console.log(`[AutoClipboard] ${message}`);
}

/**
 * Read file content and copy to clipboard
 */
async function readAndCopyToClipboard(uri) {
    try {
        showDebugMessage(`Reading file: ${uri.fsPath}`);
        const document = await vscode.workspace.fs.readFile(uri);
        let content = new TextDecoder().decode(document);
        
        // Remove trailing newline(s) if present
        content = content.replace(/\n+$/, '');
        
        // Check if content changed to avoid unnecessary clipboard writes
        if (content === lastFileContent) {
            showDebugMessage(`Content unchanged, skipping clipboard`);
            return;
        }
        
        lastFileContent = content;
        await vscode.env.clipboard.writeText(content);
        showDebugMessage(`✅ Copied to clipboard (${content.length} chars)`);
    } catch (error) {
        showDebugMessage(`❌ Error: ${error.message}`);
        vscode.window.showErrorMessage(`[AutoClipboard] Error: ${error.message}`);
    }
}

/**
 * Polling function to check file every 500ms minimum
 */
async function pollFile() {
    const config = getConfig();
    const filePath = resolveHome(config.filePath);
    const uri = vscode.Uri.file(filePath);
    
    showDebugMessage(`Polling: ${filePath}`);
    
    try {
        const stat = await vscode.workspace.fs.stat(uri);
        showDebugMessage(`File exists, size: ${stat.size} bytes`);
        await readAndCopyToClipboard(uri);
    } catch (error) {
        showDebugMessage(`File not found or error: ${error.message}`);
    }
}

/**
 * Start polling interval
 */
function startPolling() {
    if (pollingInterval) {
        clearInterval(pollingInterval);
    }
    
    const config = getConfig();
    showDebugMessage(`Starting polling every ${config.pollInterval}ms`);
    
    pollingInterval = setInterval(pollFile, config.pollInterval);
}

/**
 * Create file system watcher for the configured path
 */
function createWatcher() {
    // Dispose existing watcher if any
    if (fileWatcher) {
        fileWatcher.dispose();
        fileWatcher = null;
        showDebugMessage('Disposed old watcher');
    }

    const config = getConfig();
    const filePath = resolveHome(config.filePath);
    const uri = vscode.Uri.file(filePath);

    showDebugMessage(`Creating watcher for: ${filePath}`);

    // Create watcher for the file
    fileWatcher = vscode.workspace.createFileSystemWatcher(filePath);

    // Listen to create events
    fileWatcher.onDidCreate(async (uri) => {
        showDebugMessage(`📁 File created: ${uri.fsPath}`);
        await readAndCopyToClipboard(uri);
    });

    // Listen to change events
    fileWatcher.onDidChange(async (uri) => {
        showDebugMessage(`📝 File changed: ${uri.fsPath}`);
        await readAndCopyToClipboard(uri);
    });

    // Listen to delete events
    fileWatcher.onDidDelete(async (uri) => {
        showDebugMessage(`🗑️ File deleted: ${uri.fsPath}`);
    });

    // Initial check - if file already exists, read it
    vscode.workspace.fs.stat(uri).then(
        (stat) => {
            if (stat) {
                showDebugMessage(`File already exists, reading...`);
                readAndCopyToClipboard(uri);
            }
        },
        (error) => {
            showDebugMessage(`File doesn't exist yet, waiting...`);
        }
    );
    
    // Also start polling as fallback
    startPolling();
}

/**
 * Handle configuration changes
 */
function handleConfigurationChange(event) {
    if (event.affectsConfiguration('autoClipboard.filePath') || 
        event.affectsConfiguration('autoClipboard.pollInterval')) {
        showDebugMessage('Config changed, recreating watcher...');
        createWatcher();
    }
}

/**
 * Activate the extension
 */
function activate(context) {
    showDebugMessage('Extension activating...');
    // Create initial watcher
    createWatcher();

    // Listen to configuration changes
    context.subscriptions.push(
        vscode.workspace.onDidChangeConfiguration(handleConfigurationChange)
    );
}

/**
 * Deactivate the extension
 */
function deactivate() {
    showDebugMessage('Extension deactivating...');
    if (fileWatcher) {
        fileWatcher.dispose();
        fileWatcher = null;
    }
    if (pollingInterval) {
        clearInterval(pollingInterval);
        pollingInterval = null;
    }
}

module.exports = {
    activate,
    deactivate
};