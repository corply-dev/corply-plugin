import assert from "node:assert/strict";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { packageMappings, buildArchive, archiveFile, archiveEntries, validateArchive } from "./package-openai-plugin.mjs";

test("directory upload is isolated from general plugin instructions", async () => {
  const { directory, skill, full } = await packageMappings();
  assert.ok(directory.has(".codex-plugin/plugin.json"));
  assert.ok(directory.has(".mcp.json"));
  assert.equal(directory.get("skills/corply/SKILL.md"), "submission/openai/skills/corply/SKILL.md");
  for (const entry of directory.keys()) assert.doesNotMatch(entry, /references|credentials|\.env|server\.json|README/);
  assert.deepEqual([...skill.keys()].sort(), ["skills/corply/SKILL.md", "skills/corply/agents/openai.yaml"]);
  assert.equal(skill.get("skills/corply/SKILL.md"), "submission/openai/skills/corply/SKILL.md");
  assert.ok(full.has("corply/.codex-plugin/plugin.json"));
  assert.ok(full.has("corply/.claude-plugin/plugin.json"));
  assert.ok(full.has("corply/.cursor-plugin/plugin.json"));
  assert.ok(full.has("corply/skills/corply/references/formation.md"));
  assert.ok(full.has("corply/skills/corply/references/company-import.md"));
  assert.ok(full.has("corply/skills/corply/references/company-workspace.md"));
  for (const entry of full.keys()) {
    assert.doesNotMatch(entry, /(?:submission|scripts|\.git\/|\.env|revenue-and-payments|existing-company\.md)/);
  }
});

test("general plugin consistently ships the BUSL-1.1 license", async () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const license = await readFile(path.join(root, "LICENSE"), "utf8");
  assert.match(license, /^Business Source License 1\.1/m);
  assert.match(license, /^Licensor:\s+0Lumen Labs Corp\.$/m);
  assert.match(license, /^Additional Use Grant:\s+None$/m);
  assert.match(license, /^Change License:\s+Apache License, Version 2\.0$/m);

  const { version } = JSON.parse(await readFile(path.join(root, ".codex-plugin/plugin.json"), "utf8"));
  assert.match(version, /^\d+\.\d+\.\d+$/);
  assert.ok(version.localeCompare("0.8.1", undefined, { numeric: true }) >= 0, "versions before 0.8.1 predate BUSL-1.1");
  for (const manifest of [".codex-plugin/plugin.json", ".claude-plugin/plugin.json", ".cursor-plugin/plugin.json"]) {
    const contents = JSON.parse(await readFile(path.join(root, manifest), "utf8"));
    assert.equal(contents.version, version, `${manifest} must identify the current release`);
    assert.equal(contents.license, "BUSL-1.1", `${manifest} must not advertise a permissive license`);
  }

  const marketplace = JSON.parse(await readFile(path.join(root, ".claude-plugin/marketplace.json"), "utf8"));
  assert.equal(marketplace.plugins[0].version, version);

  const { skill, full } = await packageMappings();
  assert.ok(!skill.has("LICENSE"), "the OpenAI directory skill must remain an instructions-only upload");
  assert.equal(full.get("corply/LICENSE"), "LICENSE");
});

test("archives are deterministic and byte-verified against their own sources", async () => {
  const mappings = await packageMappings();
  const temporary = await mkdtemp(path.join(tmpdir(), "corply-package-test-"));
  try {
    for (const [kind, mapping] of Object.entries(mappings)) {
      const first = path.join(temporary, `${kind}-1.zip`);
      const second = path.join(temporary, `${kind}-2.zip`);
      await buildArchive(path.join(temporary, `${kind}-1`), first, mapping);
      await buildArchive(path.join(temporary, `${kind}-2`), second, mapping);
      assert.deepEqual(await readFile(first), await readFile(second));
      assert.equal(archiveEntries(first).length, mapping.size);
      const config = kind === "skill" ? "skills/corply/agents/openai.yaml" : kind === "directory" ? ".mcp.json" : "corply/.mcp.json";
      const text = String(archiveFile(first, config));
      if (kind === "skill") assert.match(text, /https:\/\/corply\.dev\/mcp\/openai/);
      else assert.equal(JSON.parse(text).mcpServers.corply.url, kind === "directory" ? "https://corply.dev/mcp/openai" : "https://corply.dev/mcp");
      if (kind === "directory") {
        const manifest = JSON.parse(String(archiveFile(first, ".codex-plugin/plugin.json")));
        for (const iconPath of [manifest.interface.logo, manifest.interface.composerIcon]) {
          assert.ok(mapping.has(iconPath.replace(/^\.\//, "")), "referenced artwork must be inside the directory ZIP");
        }
        const auth = JSON.parse(text).mcpServers.corply.extensions?.["com.openai"]?.auth;
        assert.deepEqual(auth, {
          type: "oauth",
          authorizationUrl: "https://corply.dev/oauth/openai/authorize",
          tokenUrl: "https://corply.dev/oauth/openai/token",
          registrationUrl: "https://corply.dev/oauth/register",
          client: { mode: "dcr" },
        });
        const review = manifest.extensions["com.openai"].review;
        assert.equal(review.commerce, false);
        assert.deepEqual(manifest.interface.capabilities, ["Read"]);
        for (const [field, value] of Object.entries({
          websiteURL: "https://corply.dev", privacyPolicyURL: "https://corply.dev/privacy",
          termsOfServiceURL: "https://corply.dev/terms", supportURL: "https://corply.dev/support",
        })) assert.equal(manifest.interface[field], value);
        assert.equal(review.test_cases.positive.length, 5);
        assert.equal(review.test_cases.negative.length, 3);
        const toolsInCases = new Set([...review.test_cases.positive, ...review.test_cases.negative]
          .flatMap((scenario) => scenario.tools_triggered.split(/,\s*/)));
        assert.deepEqual(toolsInCases, new Set(["whoami", "get_status", "None"]));
        assert.notEqual(review.demo_recording_url, "https://corply.dev/openai-plugin-review-20261014.mp4");
        const skill = String(archiveFile(first, "skills/corply/SKILL.md"));
        for (const tool of ["whoami", "get_status"]) assert.ok(skill.includes("`" + tool + "`"));
        assert.doesNotMatch(skill, /start_company_draft|save_application|create_import_intake|prepare83b|start_bank_onboarding|_corply_context/);
      }
      const wrongMapping = new Map(mapping);
      wrongMapping.set([...mapping.keys()][0], "LICENSE");
      await assert.rejects(validateArchive(first, wrongMapping), /stale bytes/);
    }
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
});
