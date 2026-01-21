"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
function generateTree(dirPath, ignore, showLines, prefix = '', isRoot = true) {
    if (!fs.existsSync(dirPath))
        return '';
    const items = fs.readdirSync(dirPath).filter(item => !ignore.includes(item));
    let result = '';
    items.forEach((item, index) => {
        const fullPath = path.join(dirPath, item);
        const isDir = fs.statSync(fullPath).isDirectory();
        // connector depends on showLines
        const connector = showLines
            ? (index === items.length - 1 ? '└── ' : '├── ')
            : ''; // no connector for tab mode
        // if showLines false, prefix already contains tabs
        result += (isRoot ? '' : prefix) + connector + item + (isDir ? '/' : '') + '\n';
        if (isDir) {
            const newPrefix = showLines
                ? prefix + (index === items.length - 1 ? '    ' : '│   ')
                : prefix + '\t'; // tab per depth for tab mode
            result += generateTree(fullPath, ignore, showLines, newPrefix, false);
        }
    });
    return result;
}
function activate(context) {
    const disposable = vscode.commands.registerCommand('filetree.generate', async (uri) => {
        const folderPath = uri?.fsPath || vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
        if (!folderPath) {
            vscode.window.showErrorMessage('No folder selected or workspace opened.');
            return;
        }
        const ignore = vscode.workspace.getConfiguration().get('filetree.ignore') || [];
        const showLines = vscode.workspace.getConfiguration().get('filetree.showLines') ?? true;
        const tree = generateTree(folderPath, ignore, showLines);
        // Open read-only virtual document
        const doc = await vscode.workspace.openTextDocument({
            content: tree,
            language: 'text',
        });
        // showTextDocument, but make it "untitled" so it's effectively read-only
        await vscode.window.showTextDocument(doc, {
            preview: false,
            viewColumn: vscode.ViewColumn.Active,
        });
    });
    context.subscriptions.push(disposable);
}
function deactivate() { }
//# sourceMappingURL=extension.js.map