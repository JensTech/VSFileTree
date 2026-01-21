import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

function generateTree(dirPath: string, ignore: string[], showLines: boolean, prefix = '', isRoot = true): string {
    if (!fs.existsSync(dirPath)) return '';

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


export function activate(context: vscode.ExtensionContext) {
    const disposable = vscode.commands.registerCommand('filetree.generate', async (uri: vscode.Uri) => {
        const folderPath = uri?.fsPath || vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
        if (!folderPath) {
            vscode.window.showErrorMessage('No folder selected or workspace opened.');
            return;
        }

        const ignore = vscode.workspace.getConfiguration().get<string[]>('filetree.ignore') || [];
        const showLines = vscode.workspace.getConfiguration().get<boolean>('filetree.showLines') ?? true;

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

export function deactivate() {}
