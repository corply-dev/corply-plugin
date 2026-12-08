/** Submission readiness is separate from the live MCP protocol contract. */
export function reviewBlockers(evidence, review) {
  const blockers = [];
  for (const group of ['positive', 'negative']) {
    const cases = review.test_cases[group];
    const observed = evidence.native_cases?.[group] ?? [];
    cases.forEach((test, index) => {
      const result = observed[index];
      if (result?.prompt !== test.prompt || result.status !== 'passed') {
        blockers.push(`${group} case ${index + 1} needs a passing native result for the current prompt`);
      } else if (!evidence.directory_zip_sha256 || result.zip_sha256 !== evidence.directory_zip_sha256) {
        blockers.push(`${group} case ${index + 1} was not verified with this directory ZIP`);
      }
    });
  }
  const demo = evidence.demo;
  const portal = evidence.portal ?? {};
  // The portal can store the walkthrough URL separately from the ZIP.
  if (demo?.status !== 'verified' || !/^https:\/\//.test(demo.url ?? '') ||
      demo.url !== (review.demo_recording_url || portal.demo_recording_url) ||
      !evidence.directory_zip_sha256 || demo.zip_sha256 !== evidence.directory_zip_sha256) {
    blockers.push('Verify an accessible walkthrough covering the review cases for this ZIP');
  }
  if (portal.evidence_zip_sha256 !== evidence.directory_zip_sha256 || !portal.evidence_zip_sha256) {
    blockers.push('Record the package digest for the saved dashboard evidence');
  }
  if (portal.developer_identity !== 'verified') blockers.push('Check the submitting organization’s verified developer identity');
  if (portal.submission_access !== 'verified') blockers.push('Verify global project residency and the operator’s submission permissions');
  if (portal.supported_clients !== 'passed') blockers.push('Run the package in the supported ChatGPT and Codex clients');
  if (portal.domain_verification !== 'verified') blockers.push('Verify the MCP domain on the target listing');
  if (portal.authentication !== 'passed') blockers.push('Submission portal authentication is incomplete');
  if (portal.mcp_scan !== 'passed') blockers.push('Submission portal MCP scan has not passed');
  if (portal.secured_reviewer_credentials !== 'saved') blockers.push('Working reviewer credentials must be saved in private Review details');
  if (portal.reviewer_sign_in !== 'passed') blockers.push('Verify fresh native sign-in with the saved reviewer credentials for this ZIP');
  if (portal.reviewer_permissions !== 'passed') blockers.push('Verify the review account can access the sample workspace and all test cases');
  return blockers;
}
