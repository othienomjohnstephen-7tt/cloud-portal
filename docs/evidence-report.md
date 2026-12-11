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

## Part B: Remaining Evidence to Capture During the AWS Deployment Step

Once we configure AWS CLI (`eu-north-1`), run `terraform plan` & `terraform apply`, set the 3 GitHub Actions OIDC variables (`AWS_ROLE_ARN`, `S3_BUCKET_NAME`, `AWS_REGION`), trigger CD, and run the controlled failure test, we will append these final screenshots here:

1. **`10-terraform-plan-apply.png`** — Terminal output of `terraform plan` & `terraform apply` provisioning the S3 bucket, OIDC provider, and IAM role *(Submission Item 5)*.
2. **`11-aws-account-profile-and-s3.png`** — AWS Console (`eu-north-1`) showing account profile/ID, S3 bucket objects, Static Website Hosting endpoint, encryption/versioning, and bucket policy *(Submission Item 6)*.
3. **`12-aws-iam-oidc-role.png`** — AWS IAM Console showing `token.actions.githubusercontent.com` OIDC provider and `cloud-portal-prod-gha-deploy-role` trust & S3 policies *(Submission Item 8)*.
4. **`13-github-cd-oidc-success.png`** — GitHub Actions CD run passing (`verify-before-deploy` + `deploy-to-aws` with OIDC `sts:get-caller-identity` logs) *(Submission Items 7, 8)*.
5. **`14-controlled-failure-test.png`** — GitHub Actions CI failing (Red X) on a controlled failure branch/PR, followed by remediation commit turning green *(Item 5(c), Submission Item 7)*.
6. **`15-live-aws-s3-portal-updated.png`** — Live deployed URL (`http://utamu-cnw2203-may24bcs4439u-portal.s3-website.eu-north-1.amazonaws.com`) open in browser before and after an automated commit update showing the updated `Build ID` & `Commit SHA` *(Submission Items 2, 9)*.
