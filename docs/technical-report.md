# TECHNICAL PROJECT REPORT

**UNIVERSAL TECHNOLOGY AND MANAGEMENT UNIVERSITY (UTAMU)**  
**School of Technology, Computing and Engineering**  
**Course:** CNW 2203 — Cloud Computing Project Examination  
**Semester:** September – December 2026  

---

**Project Title:** BridgePoint Information Network (BIN) — Automated Cloud-Hosted Partner & Stakeholder Portal Using AWS, Terraform, and GitHub Actions  
**Student Name:** Othieno M johnStephen  
**Registration Number:** MAY24/BCS/4439U  
**Programme:** BSc. Computer Science (Year 3, Semester 2)  
**GitHub Repository:** `https://github.com/othienomjohnstephen-7tt/cloud-portal`  
**Deployed Application URL:** `http://utamu-cnw2203-may24bcs4439u-portal.s3-website.eu-north-1.amazonaws.com`  
**Target AWS Region:** `eu-north-1` (Europe — Stockholm)  
**Submission Date:** December 2026  

---

## Executive Summary

Modern organisations require reliable, low-overhead digital platforms to distribute verified notices, policy documents, and operational resources to stakeholders. Traditional manual server provisioning and ad-hoc file uploads introduce configuration drift, security vulnerabilities, and inconsistent software releases. This project addresses those challenges by designing, implementing, testing, and automating an online organisational portal hosted on **Amazon Web Services (AWS)** in the `eu-north-1` region.

The solution consists of four integrated pillars: (1) a responsive, interactive **Red, Blue, and White** web portal built with HTML5, CSS3, and JavaScript featuring dedicated Homepage, Announcements, Resource Library, and Support Desk sections alongside a live build identifier; (2) declarative **Infrastructure as Code (IaC)** authored in **HashiCorp Terraform** (`v1.17.3`) to provision Amazon S3 static website hosting, encryption, versioning, public read access controls, and IAM OpenID Connect (OIDC) federation; (3) an automated **Continuous Integration and Continuous Deployment (CI/CD)** pipeline in **GitHub Actions** that validates code and Terraform configurations before authenticating keylessly to AWS via OIDC; and (4) an automated **Python `unittest` suite** paired with a controlled failure test to prove pipeline enforcement.

---

## 1. Project Background and Problem Context

### 1.1 Organisational Scenario
A small organisation seeks to establish a centralised online portal through which it can publish verified information, urgent announcements, and downloadable resources to members, partners, and the general public. Historically, small organisations either rely on static email distribution lists—resulting in fragmented versions of documents—or manage virtual machines manually through a cloud console, creating operational bottlenecks whenever updates are required.

### 1.2 Problem Statement
Manual cloud deployments present three critical operational risks:
1. **Human Error and Configuration Drift:** Creating S3 buckets, policies, and permissions manually in the AWS Management Console makes environments difficult to reproduce and audit.
2. **Inconsistent Delivery:** Without automated testing gates, broken markup, malformed JSON data, or syntax errors can reach production undetected.
3. **Credential Exposure Risk:** Storing long-lived IAM user access keys (`AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`) inside CI/CD secret stores increases the blast radius if secrets leak or are not rotated.

### 1.3 Project Objectives
The primary objective of this project is to deliver a production-style working prototype that demonstrates:
- A functional, accessible web portal deployed on AWS S3.
- Complete infrastructure lifecycle management using Terraform.
- Automated verification and keyless deployment through GitHub Actions and IAM OIDC.
- Reproducible testing, controlled failure detection, and full technical documentation.

---

## 2. Requirements Analysis and Cloud Architecture (Item One)

### 2.1 Functional and Non-Functional Requirements
To satisfy the organisational scenario and cloud engineering standards, the proposed portal must fulfill five core functional and non-functional requirements:

1. **Requirement 1 (Functional — Centralised Information, Announcements, and Resource Publishing):**  
   The web application must provide a clear homepage explaining the portal's purpose alongside at least three interactive functional sections: searchable and filterable *Announcements & Notices*, a *Resource Library* supporting previews and downloads, and an *Organisation Information & Support Desk* containing a contact directory, FAQ accordion, and validated inquiry form.

2. **Requirement 2 (Functional — Release Traceability via Build Verification):**  
   Every deployed instance of the application must expose a visible release version and build identifier (e.g., version number, CI build number, commit SHA, and deployment timestamp) so administrators and end users can objectively verify that automated updates have taken effect.

3. **Requirement 3 (Non-Functional — Infrastructure Reproducibility and Zero Console Drift):**  
   All cloud resources—including storage buckets, static website configuration, encryption, and deployment IAM roles—must be defined declaratively in version-controlled Terraform files rather than manually provisioned via the AWS Console, ensuring consistent and repeatable environment creation.

4. **Requirement 4 (Non-Functional — Automated Delivery and Quality Gating):**  
   Code changes pushed to GitHub must automatically trigger validation checks (syntax verification, unit/integration testing, and Terraform configuration checks). Deployment to AWS must occur automatically only when changes pass verification on the designated `main` branch.

5. **Requirement 5 (Non-Functional — Security, Availability, and Least Privilege):**  
   Automated deployments must authenticate using short-lived OpenID Connect (OIDC) federated tokens rather than static IAM access keys. Public access must be restricted strictly to read-only object retrieval (`s3:GetObject`) on the website bucket, while Terraform state files must be excluded from public source repositories.

### 2.2 Cloud Architecture Diagram and Component Relationships
The architecture illustrated in Figure 1 models the complete end-to-end lifecycle from developer workstation to end-user browser delivery.

```
[See attached diagram: docs/architecture-diagram.svg]
```

*(Insert `docs/architecture-diagram.svg` here when exporting to PDF/DOCX.)*

#### Component Interactions
- **Developer Workstation:** The cloud engineer authors application source files (`app/`), automated tests (`tests/`), Terraform configurations (`terraform/`), and workflow definitions (`.github/workflows/`). Local Terraform CLI commands format, validate, and apply infrastructure definitions against AWS, while `.gitignore` prevents local `.tfstate` files from entering Git history.
- **GitHub Repository (`othienomjohnstephen-7tt/cloud-portal`):** Serves as the single source of truth for application code, infrastructure definitions, tests, and documentation.
- **GitHub Actions CI Workflow (`ci.yml`):** Triggers on every push and pull request targeting `main`. It checks out the code, validates JavaScript syntax, runs the Python `unittest` suite, and executes `terraform fmt -check`, `terraform init -backend=false`, and `terraform validate`.
- **GitHub Actions CD Workflow (`cd.yml`):** Triggers on merges/pushes to `main`. It enforces a `verify-before-deploy` CI gate first, stamps CI metadata into `app/version.json`, exchanges a signed GitHub OIDC JSON Web Token (JWT) with AWS STS for temporary credentials, synchronises `app/` to the S3 bucket, and performs a live HTTP verification check.
- **AWS Infrastructure (`eu-north-1`):** Hosts the `aws_iam_openid_connect_provider`, least-privilege `aws_iam_role`, and `aws_s3_bucket` configured for static website hosting, object versioning, and server-side encryption (`AES256`).
- **End Users:** Access the portal directly over HTTP via the Amazon S3 website endpoint from desktop or mobile browsers.

### 2.3 Justification of Selected AWS Services and Tools

| Service / Tool | Functionality Justification | Automation Justification | Cost Justification |
| :--- | :--- | :--- | :--- |
| **Amazon S3 (Static Website Hosting)** | Provides 99.999999999% (11 9s) durability, native `index.html` / `error.html` routing, and high availability without managing OS patches or web servers. | Integrates natively with `aws s3 sync` inside GitHub Actions for atomic, seconds-long asset updates. | Extremely economical for small organisations: falls within AWS Free Tier (5 GB storage, 20,000 GET requests/month) and costs pennies per GB afterward—far cheaper than running an EC2 instance 24/7. |
| **AWS IAM & OpenID Connect (OIDC)** | Enforces fine-grained, temporary STS role assumption scoped strictly to a single GitHub repository and branch. | Eliminates manual key rotation workflows; tokens are issued dynamically per GitHub Actions job run. | **Free of charge**—AWS IAM and OIDC identity providers incur zero additional AWS billing. |
| **HashiCorp Terraform** | Industry-standard declarative IaC supporting modular variables, resource dependency graphs, tags, and outputs across AWS resources. | Enables automated formatting (`fmt`), syntax/schema checking (`validate`), dry-run previews (`plan`), and reproducible provisioning (`apply`). | Open-source CLI binary with **zero licensing cost** for local and CI execution. |
| **GitHub & GitHub Actions** | Combines Git version control, pull request reviews, branch protection, and integrated CI/CD runners in one platform. | YAML workflows natively execute Python tests, Terraform checks, and AWS OIDC deployments on every commit. | **Free** for public repositories and includes 2,000 free CI/CD minutes/month for private repositories. |
| **HTML5 / CSS3 / Vanilla JS & Python `unittest`** | Lightweight static frontend requires zero server runtime; Python's standard library provides deterministic testing with no external dependency bloat. | Fast CI execution (< 1 second test runtime) accelerates feedback loops during pull requests. | Zero build-server or database licensing fees. |

---

## 3. Web Application Development (Item Two)

### 3.1 Application Design and Visual Identity
The web portal (`app/`) was engineered using semantic HTML5, modern CSS3 custom properties, and modular client-side JavaScript (`app.js`). In accordance with the project design brief, the user interface adopts a disciplined **Red, Blue, and White** visual system defined in `app/styles.css`:
- **Deep Navy / Royal Blue (`#0A2458`, `#0F3D7A`, `#1D4ED8`):** Used for primary navigation bars, section headers, footer framing, and informational badges.
- **Crimson Red (`#C8102E`, `#B91C1C`):** Used for primary call-to-action buttons, urgent priority badges, header/card accent stripes, and active saved-item indicators.
- **Crisp White & Ice Surface (`#FFFFFF`, `#F4F7FB`):** Used for high-legibility content cards, form controls, and generous whitespace ensuring accessible contrast ratios.

### 3.2 Homepage and Functional Sections
1. **Homepage & Live Portal Telemetry (`#home`):**  
   Welcomes visitors with a clear value proposition communicating the portal's purpose—publishing verified organisational information, announcements, and resources. An adjacent *Portal Status & Build* panel displays real-time counts of active notices, published resources, saved bookmarks, and deployment metadata.
2. **Announcements & Notices (`#announcements`):**  
   Loads structured bulletins from `app/data/announcements.json`. Users can filter notices dynamically by text search, category (`Operations`, `Policy`, `Events`, `General`), priority (`Urgent`, `Normal`), or saved bookmarks persisted in browser `localStorage`. Clicking *Read Full Notice* opens an accessible ARIA modal dialog.
3. **Resource Library (`#resources`):**  
   Loads official guides, forms, policies, and reports from `app/data/resources.json`. Users can filter by category or keyword, inspect document contents via an instant preview modal, and trigger a real client-side file download generated via JavaScript `Blob` URLs.
4. **Organisation Information, FAQ & Support Desk (`#information`):**  
   Presents official contact hours, email, phone, and location loaded from `app/data/site-config.json`, an accessible expand/collapse FAQ accordion (`aria-expanded`), and an inquiry submission form with client-side validation (minimum name length, email format check, 10–300 character message validation) plus a session log of submitted inquiries.

### 3.3 Navigation, Responsiveness, and Version Verification
- **Navigation & Responsiveness:** A sticky header includes a skip-to-content accessibility link, desktop navigation links, and a collapsible hamburger menu (`#nav-toggle`) activated at viewports `<= 720px`. CSS Grid layouts automatically adapt from multi-column desktop grids to single-column mobile stacks below `900px`.
- **Build & Version Identifier (`app/version.json`):** At runtime, `app.js` fetches `version.json` with `cache: "no-store"` and renders `version`, `buildId`, `commitSha`, `environment`, and `deployedAt` across three locations: the top utility bar (`#header-version-pill`), the hero status card (`#app-version-badge`, `#app-build-id`), and the footer verification panel (`#footer-version`, `#footer-build-id`, `#footer-commit`). During CI/CD deployment, GitHub Actions dynamically stamps the exact run number, 7-character Git commit SHA, and UTC timestamp into `version.json` before syncing to S3.

---

## 4. Infrastructure as Code Using Terraform (Item Three)

### 4.1 Configuration Architecture
All AWS infrastructure is modularly organised inside the `terraform/` directory:
- `versions.tf`: Pins Terraform `>= 1.6.0` and `hashicorp/aws ~> 5.0` to guarantee deterministic provider behaviour.
- `providers.tf`: Configures the AWS provider in `var.aws_region` (`eu-north-1`) and applies `default_tags` (`Project`, `Course`, `Environment`, `ManagedBy`, `Owner`, `StudentID`) across all taggable AWS resources.
- `variables.tf`: Parameterises `aws_region`, `project_name`, `environment`, `bucket_name` (`utamu-cnw2203-may24bcs4439u-portal`), `github_owner`, `github_repo`, `deploy_branch`, `create_oidc_provider`, `student_name`, and `student_reg_no`.
- `main.tf`: Declares all S3 and IAM OIDC resources.
- `outputs.tf`: Exposes `s3_bucket_name`, `s3_bucket_arn`, `website_endpoint`, `website_url`, `oidc_provider_arn`, and `github_actions_role_arn`.

### 4.2 Amazon S3 Bucket and Static Website Configuration
In `terraform/main.tf`, the S3 hosting stack separates concerns across dedicated Terraform resources following AWS provider v5 best practices:
- `aws_s3_bucket.portal`: Creates the globally unique bucket with `force_destroy` configurable for clean lifecycle teardown.
- `aws_s3_bucket_website_configuration.portal`: Enables static website hosting with `index_document = "index.html"` and `error_document = "error.html"`.
- `aws_s3_bucket_versioning.portal`: Enables object versioning (`Status = "Enabled"`) to protect against accidental overwrites and facilitate rollback.
- `aws_s3_bucket_server_side_encryption_configuration.portal`: Enforces `AES256` server-side encryption (SSE-S3) on all stored objects.
- `aws_s3_bucket_public_access_block.portal`: Blocks public ACLs (`block_public_acls = true`, `ignore_public_acls = true`) while explicitly permitting the bucket policy (`block_public_policy = false`, `restrict_public_buckets = false`) required for S3 website endpoints.
- `aws_s3_bucket_policy.portal`: Attaches a least-privilege JSON policy granting `s3:GetObject` publicly on `${aws_s3_bucket.portal.arn}/*` without exposing bucket listing (`s3:ListBucket`) or write operations to anonymous users.

### 4.3 Terraform Workflow Commands Explained
Five core Terraform CLI commands govern the IaC lifecycle:

1. **`terraform fmt` (`terraform -chdir=terraform fmt -check -recursive`):**  
   Rewrites or verifies `.tf` files against HashiCorp's canonical HCL formatting standard. Enforcing `fmt -check` in CI keeps diffs clean and readable across contributors.
2. **`terraform init` (`terraform -chdir=terraform init`):**  
   Initialises the working directory, downloads declared provider plugins (`hashicorp/aws`) from the Terraform Registry, and prepares the state backend.
3. **`terraform validate` (`terraform -chdir=terraform validate`):**  
   Performs offline syntactic and semantic validation of HCL configurations, verifying attribute names, types, and resource references without contacting AWS APIs.
4. **`terraform plan` (`terraform -chdir=terraform plan -out=tfplan`):**  
   Queries current infrastructure state and AWS APIs to compute an execution plan showing exactly which resources will be created (`+`), modified (`~`), or destroyed (`-`) before making any live changes.
5. **`terraform apply` (`terraform -chdir=terraform apply tfplan`):**  
   Executes the approved execution plan in dependency order—creating the S3 bucket, applying encryption/versioning/website/policy settings, registering the GitHub OIDC provider, and creating the IAM deployment role.

### 4.4 Terraform State Management and Repository Protection
Terraform records a mapping between HCL resource definitions and real-world AWS resource IDs in a state file (`terraform.tfstate`). State management is critical for tracking dependencies, detecting infrastructure drift, and avoiding duplicate resource creation.

**Why State Files Must Be Protected and Excluded from Public Repositories:**
1. **Sensitive Metadata Exposure:** `terraform.tfstate` frequently stores sensitive attributes in plaintext, including IAM role ARNs, account IDs, policy documents, and—in more complex architectures—database passwords, private keys, or API tokens.
2. **State Corruption and Concurrency Risks:** Allowing uncoordinated local state files to be pushed and overwritten in Git can desynchronise the state file from live cloud infrastructure, causing Terraform to accidentally destroy or recreate production resources.
3. **Repository Hygiene Enforcement:** In this project, `.gitignore` explicitly excludes `.terraform/`, `*.tfstate`, `*.tfstate.*`, and `*.tfvars`. An automated unit test (`test_gitignore_protects_terraform_state` in `tests/test_portal.py`) continuously verifies that these exclusions remain intact. For multi-engineer production teams, state should additionally be stored remotely in an encrypted S3 backend with state locking enabled.

---

## 5. CI/CD Pipeline Using GitHub Actions (Item Four)

### 5.1 Continuous Integration Workflow (`.github/workflows/ci.yml`)
The CI workflow runs automatically on every `push` to any branch and on every `pull_request` targeting `main`. It executes two parallel verification jobs:
- **`validate-and-test-app`:** Checks out source code (`actions/checkout@v4`), configures Python `3.12`, validates JavaScript syntax (`node --check app/app.js`), and runs the full `unittest` suite (`python -m unittest discover -s tests -v`).
- **`validate-terraform`:** Checks out code, installs Terraform (`hashicorp/setup-terraform@v3`), checks canonical formatting (`terraform fmt -check -recursive`), initialises providers with `-backend=false`, and runs `terraform validate`.

### 5.2 Continuous Deployment Workflow (`.github/workflows/cd.yml`)
The CD workflow triggers automatically when commits are pushed or merged into the `main` branch (or manually via `workflow_dispatch`). Crucially, the `deploy-to-aws` job declares `needs: verify-before-deploy`, ensuring AWS deployment **cannot execute** unless all application tests and Terraform validations pass first.

Once `verify-before-deploy` succeeds, `deploy-to-aws` performs five steps:
1. Stamps `app/version.json` with the current GitHub Actions `run_number`, short commit SHA, and UTC deployment timestamp.
2. Authenticates to AWS via **OpenID Connect (OIDC)** using `aws-actions/configure-aws-credentials@v4`.
3. Logs the assumed AWS STS identity (`aws sts get-caller-identity`) as auditable proof of keyless role assumption.
4. Synchronises `app/` to the target S3 bucket (`aws s3 sync app/ s3://${BUCKET_NAME} --delete --cache-control "no-cache, no-store, must-revalidate"`).
5. Probes the live S3 website endpoint with `curl` and asserts that `version.json` returns HTTP 200 with the exact deployed `commitSha`.

### 5.3 Secure GitHub-to-AWS Authentication Using IAM and OIDC
Rather than generating permanent IAM user access keys and storing them as long-lived GitHub Secrets, this architecture uses **OpenID Connect (OIDC) federation**:
- **Workflow Permission:** `cd.yml` requests `permissions: id-token: write` and `contents: read`, allowing the runner to request a short-lived signed OIDC JWT from GitHub's token issuer (`https://token.actions.githubusercontent.com`).
- **AWS Trust Policy:** Terraform provisions `aws_iam_openid_connect_provider.github` and `aws_iam_role.github_actions_deploy` with a strict trust condition:
  - `token.actions.githubusercontent.com:aud` must equal `sts.amazonaws.com`.
  - `token.actions.githubusercontent.com:sub` must match `repo:othienomjohnstephen-7tt/cloud-portal:ref:refs/heads/main`.
- **Security Benefit:** Even if a fork or an unapproved feature branch runs a workflow, AWS STS rejects role assumption. Credentials expire automatically within the job's short session window, eliminating static credential leakage risks.
- **Least-Privilege Permissions:** The IAM role policy permits only `s3:ListBucket` on the portal bucket ARN and `s3:GetObject`, `s3:PutObject`, and `s3:DeleteObject` on objects inside that single bucket—no EC2, IAM, or cross-bucket permissions are granted.

### 5.4 Handling Failed Validations and Tests
When any step in `ci.yml` or `verify-before-deploy` fails (for example, a unit test assertion fails, `node --check` detects a JavaScript syntax error, or `terraform fmt -check` detects unformatted HCL), GitHub Actions immediately marks the workflow run as **Failed (Red X)**, halts downstream steps, and skips the `deploy-to-aws` job entirely. Consequently, the live S3 production bucket remains untouched in its last known-good state.

---

## 6. Testing, Verification, and Controlled Failure Demonstration (Item Five)

### 6.1 Automated Application and Hygiene Test Suite
All automated tests reside in `tests/test_portal.py` and run both locally and inside GitHub Actions:

| Test Case | Verification Scope | Expected Outcome |
| :--- | :--- | :--- |
| `test_required_application_files_exist` | Confirms `index.html`, `error.html`, `styles.css`, `app.js`, `version.json`, and `data/*.json` exist | Pass |
| `test_homepage_structure_and_functional_sections` | Verifies semantic HTML5 landmarks, `#home`, `#announcements`, `#resources`, `#information`, modal, form, and version badge IDs | Pass |
| `test_red_blue_white_color_scheme_and_responsiveness` | Verifies Red, Blue, and White CSS custom properties and responsive `@media` breakpoints | Pass |
| `test_version_and_site_config_schemas` | Validates semantic version format (`X.Y.Z`) and required site configuration fields | Pass |
| `test_announcements_and_resources_data_integrity` | Confirms `>= 3` items per dataset, non-empty required fields, and `YYYY-MM-DD` dates | Pass |
| `test_js_interactive_handlers_present` | Verifies filtering, modal, download, and version hydration functions exist with balanced braces | Pass |
| `test_http_serving_all_portal_endpoints` | Launches an embedded HTTP server and verifies `HTTP 200` on `/`, `error.html`, CSS, JS, and JSON endpoints | Pass |
| `test_gitignore_protects_terraform_state` | Verifies `.gitignore` excludes `*.tfstate` and `.terraform/` | Pass |
| `test_terraform_files_exist` | Verifies `versions.tf`, `providers.tf`, `variables.tf`, `main.tf`, and `outputs.tf` exist | Pass |

Local test execution confirmed **9 of 9 tests passing** (`Ran 9 tests in 0.164s — OK`), alongside clean `terraform fmt -check` and `terraform validate` results.

### 6.2 Live Accessibility and Automated Update Verification
After `terraform apply` provisioned the 9 AWS resources in account `734961071504` (`eu-north-1`) and configured GitHub Actions variables (`AWS_ROLE_ARN`, `S3_BUCKET_NAME`, `AWS_REGION`), live verification confirmed:
1. **Initial OIDC Production Deployment (Run `#9`, ID `48769546269`):** GitHub Actions assumed `arn:aws:sts::734961071504:assumed-role/cloud-portal-prod-gha-deploy-role/GitHubActions` via OIDC, synced all 8 application files (`58.5 KiB`) to `s3://utamu-cnw2203-may24bcs4439u-portal`, and verified `HTTP Status: 200` with live `version.json` (`version: 1.0.0`, `buildId: build-9-2206236`, `commitSha: 2206236`).
2. **Automated Code-Change Deployment on PR Merge (Run `#10`, ID `48770506001`):** Merging Pull Request `#1` (`712ca30`) into `main` automatically triggered `cd.yml`. Following the 12-second `Pre-Deployment CI Verification` gate, `Deploy Portal to AWS S3 via OIDC` deployed release `v1.0.1` in 20 seconds (`buildId: build-10-712ca30`, `deployedAt: 2026-12-11T11:10:25Z`).
3. **Browser Verification:** Opening `http://utamu-cnw2203-may24bcs4439u-portal.s3-website.eu-north-1.amazonaws.com/` confirmed the updated `v1.0.1` header pill, `build-10-712ca30` status card, and **6 Active Notices** including the newly published `ann-006` release bulletin.

### 6.3 Controlled Failure Test Procedure, Observed Results, and Remediation
To prove that the CI/CD pipeline prevents faulty changes from reaching AWS:
1. **Controlled Failure Injection:** Created branch `feature/release-v1.0.1`, set `"version": "invalid-semver-test"` inside `app/version.json` (commit `6a4341c`), and opened Pull Request `#1` targeting `main`.
2. **Observed Pipeline Behaviour (Run `#8`, ID `48770131537`):** GitHub Actions triggered `ci.yml`. While `Validate Terraform IaC` passed in 11s, `Validate & Test Web Portal` failed in 11s (`FAILED (failures=1)`) at `test_version_and_site_config_schemas` with `AssertionError: Regex didn't match: '^\d+\.\d+\.\d+$' not found in 'invalid-semver-test'`, exiting with code `1` and blocking deployment.
3. **Root Cause Remediation:** Updated `app/version.json` to valid semantic version `"1.0.1"`, added announcement `ann-006` in `app/data/announcements.json`, verified all 9 tests passed locally (`0.080s`), and pushed commit `614c151` to the PR branch. Subsequent merge to `main` (`712ca30`) passed all CI checks and automatically deployed `v1.0.1` to AWS S3.

---

## 7. Security, Cost Considerations, Technical Decisions, and Conclusions (Item Six)

### 7.1 Security Architecture Summary
- **Keyless CI/CD Federation:** Eliminates permanent AWS access keys via GitHub OIDC (`sts:AssumeRoleWithWebIdentity`) restricted to `othienomjohnstephen-7tt/cloud-portal` on `refs/heads/main`.
- **Least-Privilege IAM & S3 Policies:** Deployment role can only manage objects in the single portal bucket; anonymous internet users only receive `s3:GetObject` read access, with all public ACLs blocked (`block_public_acls = true`).
- **Encryption & Versioning:** Data at rest is encrypted using `AES256` (SSE-S3) and object versioning protects against accidental deletion.
- **State Protection & Input Hygiene:** `.gitignore` prevents leaking `.tfstate` files, and `app.js` escapes dynamic HTML via `escapeHtml()` to prevent Cross-Site Scripting (XSS) when rendering JSON data or inquiry logs.

### 7.2 Cost Considerations
Hosting a static organisational portal on Amazon S3 in `eu-north-1` is highly cost-efficient:
- **Amazon S3 Standard Storage:** First 5 GB is covered under AWS Free Tier (12 months); standard pricing beyond Free Tier is approximately \$0.023/GB-month—meaning a `< 5 MB` portal costs under \$0.01/month.
- **S3 GET Requests & Data Transfer:** 20,000 GET requests/month and 100 GB/month outbound internet data transfer are included in AWS Free Tier allowances.
- **IAM, OIDC, Terraform CLI & GitHub Actions:** \$0.00/month under standard open-source and GitHub public repository tiers.
- **Comparison:** Compared to provisioning an always-on `t3.micro` EC2 instance (~ \$7.50–\$10/month plus EBS storage and maintenance), S3 static hosting reduces infrastructure cost by over **95%** while improving durability.

### 7.3 Major Technical Decisions, Challenges, and Lessons Learned
- **Decision — Static S3 Portal vs. EC2/Containerised Backend:** For a portal publishing announcements, organisational info, and resources, a client-side static architecture on S3 eliminates server patching, reduces attack surface, and dramatically lowers operational cost.
- **Decision — Keyless OIDC vs. IAM User Keys:** Implementing OIDC added initial IAM trust-policy complexity (such as handling the single-provider-per-account constraint via `var.create_oidc_provider`), but provides substantially stronger security posture than static IAM keys.
- **Challenge — GitHub OIDC Immutable ID `sub` Claim Format:** Initial OIDC role assumption failed with `Not authorized to perform sts:AssumeRoleWithWebIdentity`. Inspecting the decoded non-secret JWT claims revealed that GitHub Actions now embeds immutable numeric owner and repository IDs inside `sub` (`repo:othienomjohnstephen-7tt@245843813/cloud-portal@1492405449:ref:refs/heads/main`). Updating the IAM trust condition in `terraform/main.tf` from `StringEquals` to `StringLike` matching both `repo:othienomjohnstephen-7tt/cloud-portal:ref:refs/heads/main` and `repo:othienomjohnstephen-7tt@*/cloud-portal@*:ref:refs/heads/main` (alongside updating the current GitHub OIDC CA thumbprints) resolved the issue immediately while preserving strict branch-level restriction.
- **Challenge — S3 Static Hosting HTTPS Limitation:** Native Amazon S3 website endpoints (`s3-website.<region>.amazonaws.com`) serve traffic over HTTP. In a future production enhancement, placing **Amazon CloudFront** with an ACM TLS certificate and Origin Access Control (OAC) in front of S3 would enable HTTPS, custom domain routing, and global edge caching while keeping the S3 bucket completely private.
- **Lesson Learned:** Embedding a machine- and human-readable `version.json` file stamped by CI removes ambiguity during deployment verification, making automated smoke tests and user demonstrations effortless.

### 7.4 Conclusion
This project successfully demonstrates the end-to-end design, implementation, automated testing, IaC provisioning, and keyless CI/CD deployment of a cloud-based organisational portal on AWS. By uniting Terraform, GitHub Actions, IAM OIDC, and Amazon S3, the solution achieves consistent, auditable, low-cost, and error-resistant software delivery that satisfies all requirements of the CNW 2203 examination.

---

## References
1. Amazon Web Services. (2026). *Hosting a static website using Amazon S3*. AWS Documentation. https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html
2. Amazon Web Services. (2026). *Creating OpenID Connect (OIDC) identity providers*. AWS IAM User Guide. https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_create_oidc.html
3. GitHub Docs. (2026). *Configuring OpenID Connect in Amazon Web Services*. GitHub Actions Security Hardening. https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/configuring-openid-connect-in-amazon-web-services
4. HashiCorp. (2026). *Terraform AWS Provider Documentation & Language Reference*. https://registry.terraform.io/providers/hashicorp/aws/latest/docs

---

## Academic Integrity and AI-Assisted Contributions Acknowledgment
In accordance with UTAMU Academic Integrity Guidelines (Examination Instruction 9), the author declares that all architectural decisions, AWS/GitHub environment setup, testing verification, and final submission review were performed individually by **Othieno M johnStephen (`MAY24/BCS/4439U`)**. An AI coding assistant (Google Antigravity / Gemini) was used as a productivity aid for drafting boilerplate HTML/CSS/JavaScript portal components, structuring Terraform HCL modules, authoring Python `unittest` cases, and organizing documentation drafts. All generated artifacts were reviewed, tested, validated, and verified by the student prior to submission.

---

## Appendices (Supporting Evidence Index)
All 18 captured screenshots are compiled in `docs/evidence/` and embedded in `docs/evidence-report.md`:
- **Appendix A:** Cloud Architecture Diagram (`docs/architecture-diagram.svg`, `docs/evidence/01-architecture-diagram.png`)
- **Appendix B:** Web Portal UI Screenshots (`docs/evidence/02-portal-homepage-desktop.png`, `03-portal-fullpage-sections.png`, `05-portal-fullpage-with-footer.png`)
- **Appendix C:** Automated Testing & Terraform CLI Evidence (`docs/evidence/04-local-tests-and-terraform-validate.png`, `10-aws cloudshell output.png`)
- **Appendix D:** GitHub Repository, OIDC CD Success & Controlled Failure Evidence (`docs/evidence/07-github-repository.png`, `08-github-actions-runs.png`, `09-github-actions-ci-pass.png`, `10-github-cd-oidc-success.png`, `11-github-variables-and-secrets.png`, `11-oidc-sts-logs-terminal.png`, `13-controlled-failure-ci-red.png`, `14-controlled-failure-log.png`, `15-pr-merged-and-checks-green.png`, `17-github-actions-cd-merge-auto-deploy.png`)
- **Appendix E:** Live Deployed AWS S3 Portal Before (`v1.0.0`) & After (`v1.0.1`) Automated Update (`docs/evidence/12-live-aws-s3-portal-v100.png`, `16-live-aws-s3-portal-updated-v101.png`)

