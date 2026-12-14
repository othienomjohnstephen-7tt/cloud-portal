# BridgePoint Information Network (BIN) — Cloud Computing Project (CNW 2203)

**Student:** Othieno M johnStephen (`MAY24/BCS/4439U`)  
**Institution:** Universal Technology and Management University (UTAMU)  
**Course:** CNW 2203 — Cloud Computing Project Examination  
**Repository:** [https://github.com/othienomjohnstephen-7tt/cloud-portal](https://github.com/othienomjohnstephen-7tt/cloud-portal)  
**Live Deployed Application URL:** [http://utamu-cnw2203-may24bcs4439u-portal.s3-website.eu-north-1.amazonaws.com](http://utamu-cnw2203-may24bcs4439u-portal.s3-website.eu-north-1.amazonaws.com)  
**Target AWS Region:** `eu-north-1` (Europe — Stockholm)

---

## 1. Project Overview

This project implements a cloud-hosted **Organisational Information, Announcements & Resource Portal** designed to minimise manual deployment effort, enforce automated quality verification, and deliver consistent updates through **Infrastructure as Code (IaC)** and **CI/CD automation**.

### Key Features
- **Homepage & Portal Status (`#home`):** Clearly communicates organisational purpose, portal KPIs, and live deployment verification metadata (`version`, `buildId`, `commitSha`, `environment`) loaded from `app/version.json`.
- **Announcements & Notices (`#announcements`):** Interactive search, category filters (`Operations`, `Policy`, `Events`, `General`), priority filtering (`Urgent` / `Normal`), bookmarking persisted in `localStorage`, and full-notice modal dialogs.
- **Resource Library (`#resources`):** Searchable and filterable handbooks, forms, policies, and reports with instant modal previews and client-side file downloads.
- **Organisation Information & Support Desk (`#information`):** Contact directory, accessible FAQ accordion, and validated inquiry submission form with session logging.
- **Red, Blue & White Design System:** High-contrast responsive UI (`app/styles.css`) styled for accessibility across desktop and mobile viewports.

---

## 2. Architecture & Technology Stack

![Cloud Architecture Diagram](docs/architecture-diagram.svg)

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Portal** | HTML5, CSS3, Vanilla JavaScript | Responsive multi-section UI, client-side filtering, modals, and version verification |
| **Automated Testing** | Python `unittest`, HTTP server tests, `node --check` | Validates DOM structure, JSON schemas, CSS tokens, JS syntax, and HTTP 200 serving |
| **Infrastructure as Code** | HashiCorp Terraform (`>= 1.6.0`, `hashicorp/aws ~> 5.0`) | Declaratively provisions S3 website hosting, encryption, versioning, public-read policy, OIDC provider, and IAM role |
| **Cloud Hosting** | Amazon Web Services (AWS S3 in `eu-north-1`) | Durable, serverless static website hosting with SSE-S3 encryption |
| **CI/CD & Security** | GitHub Actions + IAM OpenID Connect (OIDC) | Keyless short-lived AWS authentication, automated CI gates, and zero-touch S3 deployment |

---

## 3. Repository Structure

```text
cloud-portal/
├── .github/
│   └── workflows/
│       ├── ci.yml                     # CI validation (tests, JS check, Terraform fmt & validate)
│       └── cd.yml                     # Pre-deploy CI gate + OIDC AWS S3 sync + live HTTP verification
├── app/
│   ├── data/
│   │   ├── announcements.json         # Structured portal announcements
│   │   ├── resources.json             # Downloadable resource catalog
│   │   └── site-config.json           # Centralised organisation name & contact details
│   ├── app.js                         # Portal interactivity & dynamic data hydration
│   ├── error.html                     # Custom S3 HTTP 404 error document
│   ├── index.html                     # Main portal application
│   ├── styles.css                     # Responsive Red, Blue & White stylesheet
│   └── version.json                   # Release version & CI-stamped build identifier
├── docs/
│   ├── CNW2203-Technical-Report-Othieno-M-johnStephen.pdf # Final 12-page technical report (PDF)
│   ├── architecture-diagram.mmd                           # Mermaid source for cloud architecture diagram
│   ├── architecture-diagram.svg                           # Vector cloud architecture diagram
│   └── technical-report.md                                # Markdown technical examination report
├── terraform/
│   ├── main.tf                        # S3 bucket, website config, policies, OIDC provider & IAM role
│   ├── outputs.tf                     # Exported bucket name, website URL & OIDC role ARN
│   ├── providers.tf                   # AWS provider & default resource tags
│   ├── terraform.tfvars.example       # Example Terraform variable values
│   ├── variables.tf                   # Configurable inputs (region, repo, student tags)
│   └── versions.tf                    # Terraform & AWS provider version constraints
├── tests/
│   └── test_portal.py                 # Automated application, HTTP & IaC hygiene tests
├── .gitignore                         # Excludes Terraform state files (*.tfstate*), caches, secrets
└── README.md                          # Project & reproduction documentation
```

---

## 4. How to Reproduce the Implementation

### Step 1: Clone, Test & Preview the Portal Locally
```powershell
git clone https://github.com/othienomjohnstephen-7tt/cloud-portal.git
cd cloud-portal

# Run automated Python test suite
python -m unittest discover -s tests -v

# Preview the web portal locally
python -m http.server 8080 --directory app
```
Open `http://127.0.0.1:8080` in your browser.

### Step 2: Provision AWS Infrastructure with Terraform
Ensure AWS CLI credentials are active in your shell (`aws sts get-caller-identity`), then execute:
```powershell
terraform -chdir=terraform fmt -check -recursive
terraform -chdir=terraform init
terraform -chdir=terraform validate
terraform -chdir=terraform plan -out=tfplan
terraform -chdir=terraform apply tfplan
```
Note the Terraform outputs after `apply`:
- `s3_bucket_name` (e.g., `utamu-cnw2203-may24bcs4439u-portal`)
- `github_actions_role_arn`
- `website_url`

> **Security Note:** Never commit `terraform.tfstate`, `terraform.tfstate.backup`, or `terraform.tfvars` to Git. These are excluded in `.gitignore`.

### Step 3: Configure GitHub Actions Repository Variables (OIDC)
In your GitHub repository, open **Settings → Secrets and variables → Actions → Variables** and add:
- `AWS_ROLE_ARN`: value from `terraform output -raw github_actions_role_arn`
- `S3_BUCKET_NAME`: value from `terraform output -raw s3_bucket_name`
- `AWS_REGION`: `eu-north-1`

No `AWS_ACCESS_KEY_ID` or `AWS_SECRET_ACCESS_KEY` secrets are required because `.github/workflows/cd.yml` authenticates via **OpenID Connect (OIDC)**.

### Step 4: Trigger Automated CI/CD & Controlled Failure Test
1. **Automated Deployment:** Push a commit to `main` (e.g., updating an announcement or version). GitHub Actions runs `verify-before-deploy`, exchanges an OIDC JWT for short-lived STS credentials, stamps `app/version.json`, syncs `app/` to S3, and verifies HTTP 200 on the live URL.
2. **Controlled Failure Test:** Create a feature branch, introduce an intentional failing test or invalid Terraform formatting, open a Pull Request, and observe `ci.yml` failing and blocking merge/deployment. Revert or fix the commit to restore green CI.

