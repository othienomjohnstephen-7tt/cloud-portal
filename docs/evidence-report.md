# Examination Evidence & Screenshots Bundle (For Technical Report)

**Project:** BridgePoint Information Network (BIN) — Cloud Computing Project (CNW 2203)  
**Student:** Othieno M johnStephen (`MAY24/BCS/4439U`)  
**GitHub Repository:** https://github.com/othienomjohnstephen-7tt/cloud-portal  
**Target AWS Region:** `eu-north-1` (Stockholm)

This file consolidates all captured evidence screenshots so far (ready to insert into the Appendices of `docs/technical-report.md` or export directly to PDF/Word), alongside the exact remaining AWS & CI/CD screenshots to capture in the final AWS deployment step.

---

## Part A: Captured Evidence Ready for the Report

### 1. Cloud Architecture Diagram (`docs/architecture-diagram.svg`)
*Covers: Item 1(b), Submission Item 4*

![Cloud Architecture Diagram](evidence/01-architecture-diagram.png)

---

### 2. Web Portal Homepage & Build Verification Card (Desktop)
*Covers: Item 2(a), Item 2(c), Item 2(d) — Red, Blue & White Theme*

![Web Portal Homepage Desktop](evidence/02-portal-homepage-desktop.png)

---

### 3. Full Portal Functional Sections (Announcements, Resource Library, Information & Support)
*Covers: Item 2(b), Item 2(c)*

![Full Portal Functional Sections](evidence/03-portal-fullpage-sections.png)

---

### 4. Footer Deployment Verification Panel (`version.json` Metadata)
*Covers: Item 2(d)*

![Full Portal With Footer Deployment Verification](evidence/05-portal-fullpage-with-footer.png)

---

### 5. Responsive Mobile Viewport (`412x915`)
*Covers: Item 2(c)*

![Mobile Responsive Portal](evidence/06-portal-mobile-responsive.png)

---

### 6. Automated Python `unittest` Suite (9/9 Passing) & Terraform Formatting/Validation
*Covers: Item 3(e), Item 5(a), Submission Item 5*

![Local Automated Tests and Terraform Validation](evidence/04-local-tests-and-terraform-validate.png)

---

### 7. GitHub Repository Structure & Documentation
*Covers: Item 6(b), Submission Item 1, Submission Item 10*

![GitHub Repository Overview](evidence/07-github-repository.png)

---

### 8. GitHub Actions Workflows Overview & Successful CI Execution (`#1`)
*Covers: Item 4(a), Item 4(b), Submission Item 7*

![GitHub Actions Runs List](evidence/08-github-actions-runs.png)

![GitHub Actions CI Passing Run](evidence/09-github-actions-ci-pass.png)

---

## Part B: Live AWS Provisioning, OIDC Deployment, Controlled Failure & Auto-Update Evidence

### 9. AWS Account Profile & Terraform `apply` Provisioning in `eu-north-1`
*Covers: Item 3(e), Submission Items 5 & 6 — AWS Account `734961071504` (`OTHIENO M John Stephen`), `Apply complete! Resources: 9 added, 0 changed, 0 destroyed.`*

![AWS CloudShell Terraform Apply and Outputs](evidence/10-aws%20cloudshell%20output.png)

---

### 10. Successful GitHub Actions CD Deployment via OIDC (`Run #9`) & STS Logs
*Covers: Item 4(c), Item 4(d), Submission Items 7 & 8 — Assumed role `arn:aws:sts::734961071504:assumed-role/cloud-portal-prod-gha-deploy-role/GitHubActions` with zero permanent AWS access keys*

![GitHub Actions CD Success Run #9](evidence/10-github-cd-oidc-success.png)

![OIDC STS Role Assumption and S3 Sync Logs](evidence/11-oidc-sts-logs-terminal.png)

---

### 11. Live Deployed Web Portal on AWS S3 — Initial Release (`v1.0.0`, `build-9-2206236`)
*Covers: Item 5(b), Submission Item 2 — Live URL: `http://utamu-cnw2203-may24bcs4439u-portal.s3-website.eu-north-1.amazonaws.com`*

![Live AWS S3 Portal v1.0.0](evidence/12-live-aws-s3-portal-v100.png)

---

### 12. Controlled Failure Test (`Run #8` on PR `#1`) & Failure Log
*Covers: Item 4(f), Item 5(c), Item 5(d), Submission Item 7 — CI rejects invalid semantic version `invalid-semver-test` (`FAILED (failures=1)`) and prevents deployment*

![Controlled Failure Test CI Red X](evidence/13-controlled-failure-ci-red.png)

![Controlled Failure Test Log](evidence/14-controlled-failure-log.png)

---

### 13. Pull Request `#1` Remediated & Merged, Triggering Automated `v1.0.1` Deployment (`Run #10`)
*Covers: Item 4(c), Item 4(e), Item 5(b), Submission Item 9*

![Pull Request #1 Merged](evidence/15-pr-merged-and-checks-green.png)

![GitHub Actions CD Auto-Deploy on Merge](evidence/17-github-actions-cd-merge-auto-deploy.png)

---

### 14. Live Deployed Web Portal After Automated Update (`v1.0.1`, `build-10-712ca30`, 6 Active Notices)
*Covers: Item 2(d), Item 4(e), Item 5(b), Submission Items 2 & 9*

![Live AWS S3 Portal Updated v1.0.1](evidence/16-live-aws-s3-portal-updated-v101.png)

