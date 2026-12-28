import { captureOutput } from "@oclif/test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CanjaCommand } from "#/canja-command.js";

class Probe extends CanjaCommand {
  static description = "A command for the tests";
  static examples = ["<%= config.bin %> probe"];

  async run(): Promise<{ address: string }> {
    await this.parse(Probe);
    this.log("ran");
    return { address: this.apiConfig.url };
  }
}

const root = import.meta.dirname;

describe("CanjaCommand", () => {
  beforeEach(() => {
    vi.stubEnv("CANJA_API_KEY", "admin-key");
    vi.stubEnv("CANJA_API_URL", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  describe("without CANJA_API_KEY", () => {
    beforeEach(() => {
      vi.stubEnv("CANJA_API_KEY", "");
    });

    it("exits 2 with the sentence, before the command runs", async () => {
      // when
      const { stdout, stderr, error } = await captureOutput(() => Probe.run([], root));

      // then
      expect(stderr).toBe("Set CANJA_API_KEY to the admin key.\n");
      expect(stdout).toBe("");
      expect(error?.oclif?.exit).toBe(2);
    });

    it("counts a key of only spaces as missing", async () => {
      // given
      vi.stubEnv("CANJA_API_KEY", "   ");

      // when
      const { stderr, error } = await captureOutput(() => Probe.run([], root));

      // then
      expect(stderr).toBe("Set CANJA_API_KEY to the admin key.\n");
      expect(error?.oclif?.exit).toBe(2);
    });

    it("writes the code and title to stderr with --json", async () => {
      // when
      const { stdout, stderr, error } = await captureOutput(() => Probe.run(["--json"], root));

      // then
      expect(JSON.parse(stderr)).toEqual({
        code: "cli.api_key.missing",
        title: "Set CANJA_API_KEY to the admin key.",
      });
      expect(stdout).toBe("");
      expect(error?.oclif?.exit).toBe(2);
    });
  });

  describe("the API's address", () => {
    it("is production, said nothing about, without CANJA_API_URL", async () => {
      // given
      vi.stubEnv("CANJA_API_URL", undefined);

      // when
      const { stdout, stderr, error, result } = await captureOutput(() => Probe.run([], root));

      // then
      expect(error).toBeUndefined();
      expect(stdout).toBe("ran\n");
      expect(stderr).toBe("");
      expect(result).toEqual({ address: "https://api.canja.pt" });
    });

    it("is production, said nothing about, when CANJA_API_URL is only spaces", async () => {
      // given
      vi.stubEnv("CANJA_API_URL", "  ");

      // when
      const { stderr, result } = await captureOutput(() => Probe.run([], root));

      // then
      expect(stderr).toBe("");
      expect(result).toEqual({ address: "https://api.canja.pt" });
    });

    it("is still production with a trailing slash", async () => {
      // given
      vi.stubEnv("CANJA_API_URL", "https://api.canja.pt/");

      // when
      const { stderr, result } = await captureOutput(() => Probe.run([], root));

      // then
      expect(stderr).toBe("");
      expect(result).toEqual({ address: "https://api.canja.pt" });
    });

    it("is CANJA_API_URL when set, and the command says which it uses on stderr", async () => {
      // given
      vi.stubEnv("CANJA_API_URL", "http://localhost:8080");

      // when
      const { stdout, stderr, result } = await captureOutput(() => Probe.run(["--json"], root));

      // then
      expect(stderr).toBe("Using http://localhost:8080\n");
      expect(JSON.parse(stdout)).toEqual({ address: "http://localhost:8080" });
      expect(result).toEqual({ address: "http://localhost:8080" });
    });
  });
});
