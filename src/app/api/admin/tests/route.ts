import { NextResponse } from "next/server";
import { getAdminFromCookies } from "@/admin/auth";
import { spawn } from "child_process";

export const dynamic = "force-dynamic";

export async function POST() {
  const admin = await getAdminFromCookies();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();

      try {
        const vitest = spawn("npx", [
          "vitest",
          "run",
          "--reporter=./vitest-stream-reporter.mjs",
        ], {
          cwd: process.cwd(),
          shell: true,
          timeout: 120000,
          stdio: ["ignore", "pipe", "pipe"],
        });

        let hasData = false;

        vitest.stdout.on("data", (chunk: Buffer) => {
          hasData = true;
          controller.enqueue(encoder.encode(chunk.toString()));
        });

        let stderr = "";
        vitest.stderr.on("data", (chunk: Buffer) => {
          stderr += chunk.toString();
        });

        vitest.on("close", (code) => {
          if (!hasData) {
            controller.enqueue(
              encoder.encode(
                JSON.stringify({
                  type: "error",
                  message: stderr.trim() || `vitest exited with code ${code}`,
                }) + "\n"
              )
            );
          }
          controller.close();
        });

        vitest.on("error", (err: Error) => {
          controller.enqueue(
            encoder.encode(
              JSON.stringify({ type: "error", message: err.message }) + "\n"
            )
          );
          controller.close();
        });
      } catch (err) {
        controller.enqueue(
          encoder.encode(
            JSON.stringify({
              type: "error",
              message: err instanceof Error ? err.message : "Kunde inte starta vitest",
            }) + "\n"
          )
        );
        controller.close();
      }
    },
  });

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-cache",
    },
  });
}
