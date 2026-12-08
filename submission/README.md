# Corply OpenAI directory package 0.8.7

Prepared December 7, 2026. This ZIP is a candidate for the existing Corply directory listing, package `corply`, using the existing OAuth connection at `https://corply.dev/mcp/openai`. Verify the deployed version, run a fresh reviewer login through the exact installed package, and retain its submission receipt.

The listing covers Delaware C-Corp application preparation, formation document review, existing company imports, cap-table records and operating work. The first starter prompt is “Set up a DE C Corp for us.” The directory can report existing payment and filing activity. Its tools cannot redeem a saved fee waiver, activate a paid service, create a checkout, order a registered agent or submit a formation for filing. Document preparation can send signature requests or execute the founder’s previously authorized 83(b) election. Bank onboarding is outside this listing. The walkthrough demonstrates application preparation.

Run `node --test scripts/package-openai-plugin.test.mjs scripts/review-readiness.test.mjs` and `node scripts/package-openai-plugin.mjs`. Upload `corply-openai-directory.zip` after validating the deployed release. The packager verifies every archived file against its source.

Run `node scripts/check-mcp-sync.mjs --submission=openai` following the backend deployment and update [review evidence](review-evidence.json) with the results from this exact release. The candidate [inventory](openai-tool-inventory.json) captures the expected tool contract. In a fresh private session use only the dedicated reviewer account and the credentials in secure Review details. Verify the connected identity and both named demo companies, then run the five positive and three negative cases in [the manifest](openai/.codex-plugin/plugin.json). Record the ZIP digest in each native result’s `zip_sha256` and verify that the portal shows the matching package version. Save the portal scan result and the version-specific credential save acknowledgment. Only a reviewer login or reviewer-side confirmation establishes that OpenAI’s reviewers retrieved working credentials.

## OAuth client continuity

Version 0.8.6 specified the MCP URL. Version 0.8.7 declares the same resource together with the public OAuth endpoints and dynamic client registration method. Check the client identifier and callback after upload to verify continuity. [OpenAI submission instructions](https://developers.openai.com/plugins/deploy/submission#configure-authentication-for-submission)

On the existing listing, record the saved resource, client identifier and callback in redacted private evidence before the upload. After the upload, compare those values, run fresh native authorization through the installed ZIP, verify the expected signed-in identity and record whether OpenAI reused or reissued the client. Never record passwords, tokens, cookies or authorization codes.

The general plugin, Claude listing and MCP registry release separately.

Directory package version is `0.8.7`. The candidate MCP server reports `0.12.4`. The separate universal MCP registry metadata in [server.json](../server.json) remains at `0.11.1`.
