import { Project } from "ts-morph";

export class ButterflyEffectEngine {
    private project: Project;

    constructor(tsConfigFilePath?: string) {
        this.project = new Project({
            tsConfigFilePath: tsConfigFilePath,
            skipAddingFilesFromTsConfig: !tsConfigFilePath,
        });
    }

    public analyzeImpact(filePath: string, functionName: string): string[] {
        const sourceFile = this.project.getSourceFile(filePath) || this.project.addSourceFileAtPath(filePath);
        if (!sourceFile) return [];

        const func = sourceFile.getFunction(functionName) || sourceFile.getClass(functionName);
        if (!func) return [];

        const impactedFiles = new Set<string>();
        const references = func.findReferencesAsNodes();
        
        for (const ref of references) {
            const refFile = ref.getSourceFile().getFilePath();
            if (refFile !== filePath) {
                impactedFiles.add(refFile);
            }
        }

        return Array.from(impactedFiles);
    }
}
