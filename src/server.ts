import {
    createConnection,
    TextDocuments,
    Diagnostic,
    DiagnosticSeverity,
    ProposedFeatures,
    InitializeParams,
    TextDocumentSyncKind,
    InitializeResult,
    HoverParams,
    Hover,
    CodeActionParams,
    CodeAction,
    CodeActionKind,
    TextEdit
} from 'vscode-languageserver/node';

import { TextDocument } from 'vscode-languageserver-textdocument';
import { AIBrain } from './brain';
import { IgniteDB } from './db';

const connection = createConnection(ProposedFeatures.all);
const documents: TextDocuments<TextDocument> = new TextDocuments(TextDocument);

const brain = new AIBrain();
const db = new IgniteDB();

connection.onInitialize((params: InitializeParams) => {
    return {
        capabilities: {
            textDocumentSync: TextDocumentSyncKind.Incremental,
            hoverProvider: true,
            codeActionProvider: true
        }
    };
});

let debounceTimers: { [uri: string]: NodeJS.Timeout } = {};

documents.onDidChangeContent(change => {
    const uri = change.document.uri;
    if (debounceTimers[uri]) {
        clearTimeout(debounceTimers[uri]);
    }
    debounceTimers[uri] = setTimeout(() => {
        validateTextDocument(change.document);
    }, 2000);
});

const documentFindings: { [uri: string]: any[] } = {};

async function validateTextDocument(textDocument: TextDocument): Promise<void> {
    const text = textDocument.getText();
    const contextText = text.substring(0, 4000); 
    const bugs = await brain.analyzeIntentVsReality(contextText, "");
    
    const diagnostics: Diagnostic[] = [];
    documentFindings[textDocument.uri] = [];

    for (const bug of bugs) {
        const line = Math.max(0, (bug.lineRef || 1) - 1);
        
        const diagnostic: Diagnostic = {
            severity: DiagnosticSeverity.Warning,
            range: {
                start: { line: line, character: 0 },
                end: { line: line, character: 100 }
            },
            message: `Ignite AI: ${bug.message}`,
            source: 'ignite-vibe-coder'
        };
        diagnostics.push(diagnostic);
        
        documentFindings[textDocument.uri].push({
            diagnostic,
            reason: bug.reason,
            suggestedFix: bug.suggestedFix
        });

        db.logBugDetection(textDocument.uri, bug.message, bug.reason);
    }

    connection.sendDiagnostics({ uri: textDocument.uri, diagnostics });
}

connection.onHover((params: HoverParams): Hover | null => {
    const uri = params.textDocument.uri;
    const findings = documentFindings[uri];
    if (!findings) return null;

    for (const finding of findings) {
        const d = finding.diagnostic;
        if (params.position.line >= d.range.start.line && params.position.line <= d.range.end.line) {
            return {
                contents: {
                    kind: 'markdown',
                    value: `**Ignite AI Insight**\n\n*Why?*\n${finding.reason}\n\n*Suggested Fix:*\n\`\`\`\n${finding.suggestedFix}\n\`\`\``
                }
            };
        }
    }
    return null;
});

connection.onCodeAction((params: CodeActionParams): CodeAction[] => {
    const actions: CodeAction[] = [];
    const uri = params.textDocument.uri;
    const findings = documentFindings[uri];
    
    if (!findings) return actions;

    for (const diagnostic of params.context.diagnostics) {
        const finding = findings.find(f => f.diagnostic.message === diagnostic.message);
        if (finding && finding.suggestedFix) {
            const fixAction: CodeAction = {
                title: 'Ignite AI Auto-Fix',
                kind: CodeActionKind.QuickFix,
                diagnostics: [diagnostic],
                edit: {
                    changes: {
                        [uri]: [
                            TextEdit.replace(diagnostic.range, finding.suggestedFix)
                        ]
                    }
                }
            };
            actions.push(fixAction);
        }
    }
    return actions;
});

documents.listen(connection);
connection.listen();
