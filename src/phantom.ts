import * as vm from 'vm';

export interface PhantomResult {
    success: boolean;
    error?: string;
    output?: any;
}

export class PhantomExecutionEngine {
    public async fuzzTestFunction(functionCode: string, functionName: string, fuzzyArgs: any[]): Promise<PhantomResult> {
        return new Promise((resolve) => {
            try {
                const sandbox = {
                    console: { log: () => {} },
                    setTimeout: setTimeout,
                };
                vm.createContext(sandbox);

                const runCode = `
                    ${functionCode}
                    ${functionName}(...${JSON.stringify(fuzzyArgs)});
                `;

                const script = new vm.Script(runCode);
                const result = script.runInContext(sandbox, { timeout: 1000 });
                
                resolve({ success: true, output: result });
            } catch (err: any) {
                resolve({ success: false, error: err.message });
            }
        });
    }
}
