"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/extension.ts
var extension_exports = {};
__export(extension_exports, {
  activate: () => activate,
  deactivate: () => deactivate
});
module.exports = __toCommonJS(extension_exports);
var vscode = __toESM(require("vscode"));
var fs = __toESM(require("fs"));
var path = __toESM(require("path"));
function generateTree(dirPath, ignore, showLines, prefix = "", isRoot = true) {
  if (!fs.existsSync(dirPath)) return "";
  const items = fs.readdirSync(dirPath).filter((item) => !ignore.includes(item));
  let result = "";
  items.forEach((item, index) => {
    const fullPath = path.join(dirPath, item);
    const isDir = fs.statSync(fullPath).isDirectory();
    const connector = showLines ? index === items.length - 1 ? "\u2514\u2500\u2500 " : "\u251C\u2500\u2500 " : "";
    result += (isRoot ? "" : prefix) + connector + item + (isDir ? "/" : "") + "\n";
    if (isDir) {
      const newPrefix = showLines ? prefix + (index === items.length - 1 ? "    " : "\u2502   ") : prefix + "	";
      result += generateTree(fullPath, ignore, showLines, newPrefix, false);
    }
  });
  return result;
}
function activate(context) {
  const disposable = vscode.commands.registerCommand("filetree.generate", async (uri) => {
    const folderPath = uri?.fsPath || vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
    if (!folderPath) {
      vscode.window.showErrorMessage("No folder selected or workspace opened.");
      return;
    }
    const ignore = vscode.workspace.getConfiguration().get("filetree.ignore") || [];
    const showLines = vscode.workspace.getConfiguration().get("filetree.showLines") ?? true;
    const tree = generateTree(folderPath, ignore, showLines);
    const doc = await vscode.workspace.openTextDocument({
      content: tree,
      language: "text"
    });
    await vscode.window.showTextDocument(doc, {
      preview: false,
      viewColumn: vscode.ViewColumn.Active
    });
  });
  context.subscriptions.push(disposable);
}
function deactivate() {
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  activate,
  deactivate
});
//# sourceMappingURL=extension.js.map
