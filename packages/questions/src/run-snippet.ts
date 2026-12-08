import { inspect } from "node:util";
import vm from "node:vm";

// Runs a template snippet the way Node would and returns what it printed.
// Only for checking templates in tests and in the preview script: templates
// are reviewed code from this repository. Player code goes through
// isolated-vm on the API, never through this function.
export async function runSnippet(code: string): Promise<string> {
  const lines: string[] = [];
  const format = (args: unknown[]) =>
    args.map((arg) => (typeof arg === "string" ? arg : inspect(arg))).join(" ");
  const recordError = (error: unknown) => {
    // instanceof does not work here: errors thrown inside the VM come from
    // another realm.
    const name = typeof error === "object" && error !== null && "name" in error ? error.name : null;
    lines.push(typeof name === "string" ? name : "Error");
  };

  let pendingTimers = 0;
  const context = vm.createContext({
    console: { log: (...args: unknown[]) => lines.push(format(args)) },
    setTimeout: (callback: () => void, ms?: number) => {
      pendingTimers++;
      return setTimeout(() => {
        pendingTimers--;
        try {
          callback();
        } catch (error) {
          recordError(error);
        }
      }, ms);
    },
  });

  try {
    vm.runInContext(code, context, { timeout: 500 });
  } catch (error) {
    recordError(error);
  }

  // Lets microtasks and timers, including ones scheduled by other timers, run
  // before reading the output.
  const giveUpAt = Date.now() + 500;
  do {
    await new Promise((resolve) => setImmediate(resolve));
  } while (pendingTimers > 0 && Date.now() < giveUpAt);
  return lines.join("\n");
}
