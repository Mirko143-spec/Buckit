import { writeSync } from "node:fs";

export default class StreamReporter {
  onInit(ctx) {
    this.ctx = ctx;
  }

  onTestRunStart(specs) {
    this.total = specs.length;
    this.completed = 0;
    this.results = [];
    writeSync(1, JSON.stringify({ type: "start", total: this.total }) + "\n");
  }

  onTestModuleEnd(testModule) {
    this.completed++;
    const file = testModule.task;
    const assertions = [];

    const visit = (children) => {
      for (const child of children) {
        if (child.type === "test") {
          assertions.push({
            title: child.name,
            status: child.result().state,
            failureMessages:
              child
                .result()
                .errors?.map((e) => e.message || String(e))
                .filter(Boolean) || [],
          });
        } else if (child.children) {
          visit(child.children);
        }
      }
    };
    visit(testModule.children);

    this.results.push({
      name: file.name || file.filepath,
      status: testModule.state() === "passed" ? "passed" : "failed",
      assertionResults: assertions,
    });

    writeSync(
      1,
      JSON.stringify({
        type: "progress",
        completed: this.completed,
        total: this.total,
        file: file.name,
      }) + "\n"
    );
  }

  onTestRunEnd(testModules, unhandledErrors) {
    const numTotalTests = this.results.reduce(
      (a, r) => a + r.assertionResults.length,
      0
    );
    const numPassedTests = this.results.reduce(
      (a, r) => a + r.assertionResults.filter((t) => t.status === "passed").length,
      0
    );
    const numFailedTests = this.results.reduce(
      (a, r) => a + r.assertionResults.filter((t) => t.status === "failed").length,
      0
    );
    const success = numFailedTests === 0 && unhandledErrors.length === 0;

    writeSync(
      1,
      JSON.stringify({
        type: "result",
        success,
        numTotalTests,
        numPassedTests,
        numFailedTests,
        numSkippedTests: numTotalTests - numPassedTests - numFailedTests,
        testResults: this.results,
      }) + "\n"
    );
  }

  onTestSuiteResult() {}
  onTestCaseResult() {}
  onWatcherStart() {}
  onWatcherRerun() {}
  onServerRestart() {}
  onUserConsoleLog() {}
  onCoverage() {}
}
