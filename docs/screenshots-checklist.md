# Required Submission Screenshots & Direct Links Checklist

Use this checklist to capture all screenshots required for **Items 5–9 of the Required Submission Items**. Once your AWS infrastructure is provisioned and your code is pushed to GitHub, open each link below and save the screenshot for your submission appendix.

---

## 1. GitHub Repository & Actions Evidence (Submission Items 1, 7, 8, 9)

| Screenshot # | What to Capture | Direct Link |
| :--- | :--- | :--- |
| **S1** | **GitHub Repository Overview** showing organised folders (`app/`, `terraform/`, `.github/workflows/`, `tests/`, `docs/`, `README.md`) | [Repository Home](https://github.com/othienomjohnstephen-7tt/cloud-portal) |
| **S2** | **GitHub Actions Variables (OIDC Config)** showing `AWS_ROLE_ARN`, `S3_BUCKET_NAME`, `AWS_REGION` (and zero static AWS access keys in Secrets) | [Actions Variables Settings](https://github.com/othienomjohnstephen-7tt/cloud-portal/settings/variables/actions) |
| **S3** | **Successful CI & CD Workflow Run** showing green checkmarks for `verify-before-deploy` and `deploy-to-aws` | [GitHub Actions Runs](https://github.com/othienomjohnstephen-7tt/cloud-portal/actions) |
| **S4** | **OIDC Authentication Step Logs** inside the `Deploy Portal to AWS S3 via OIDC` job showing `aws-actions/configure-aws-credentials@v4` and `aws sts get-caller-identity` output (`AssumedRole`) | [CD Workflow Runs](https://github.com/othienomjohnstephen-7tt/cloud-portal/actions/workflows/cd.yml) |
| **S5** | **Controlled Failure Test Workflow Run (Red X)** showing CI detecting an intentional failing test / invalid Terraform config and blocking deployment | [CI Workflow Runs](https://github.com/othienomjohnstephen-7tt/cloud-portal/actions/workflows/ci.yml) |
| **S6** | **Automatic Code-Change Deployment** showing commit on `main` triggering CD and live HTTP verification passing | [Commit History](https://github.com/othienomjohnstephen-7tt/cloud-portal/commits/main) |

---

## 2. AWS Console Account & Resource Evidence (Submission Items 2, 6, 8)

> Make sure you are signed in to your AWS Console in **`eu-north-1` (Stockholm)** so your account ID/profile menu in the top-right corner is visible!

| Screenshot # | What to Capture | Direct Link |
| :--- | :--- | :--- |
| **S7** | **AWS Account Profile & Console Home** (click top-right account name/ID dropdown so your AWS Account ID & user/role identity are clearly visible) | [AWS Console Home (eu-north-1)](https://eu-north-1.console.aws.amazon.com/console/home?region=eu-north-1) |
| **S8** | **Amazon S3 Bucket & Uploaded Objects** showing `utamu-cnw2203-may24bcs4439u-portal` with `index.html`, `error.html`, `styles.css`, `app.js`, `version.json`, and `data/` | [AWS S3 Buckets (eu-north-1)](https://eu-north-1.console.aws.amazon.com/s3/buckets?region=eu-north-1) |
| **S9** | **S3 Bucket Properties — Static Website Hosting, Versioning & Encryption** showing the live Bucket Website Endpoint URL | [S3 Bucket Properties](https://eu-north-1.console.aws.amazon.com/s3/bucket/utamu-cnw2203-may24bcs4439u-portal/property?region=eu-north-1) |
| **S10** | **S3 Bucket Permissions — Public Read Policy** showing `AllowPublicReadWebsiteObjects` (`s3:GetObject`) and Block Public ACLs | [S3 Bucket Permissions](https://eu-north-1.console.aws.amazon.com/s3/bucket/utamu-cnw2203-may24bcs4439u-portal/permissions?region=eu-north-1) |
| **S11** | **IAM Identity Provider (OIDC)** showing `token.actions.githubusercontent.com` | [IAM Identity Providers](https://us-east-1.console.aws.amazon.com/iam/home#/identity_providers) |
| **S12** | **IAM Deployment Role & Trust Policy** showing `cloud-portal-prod-gha-deploy-role` trust relationship scoped to `repo:othienomjohnstephen-7tt/cloud-portal:ref:refs/heads/main` and S3 inline policy | [IAM Roles](https://us-east-1.console.aws.amazon.com/iam/home#/roles) |

---

## 3. Live Deployed Website & Local Terminal Evidence (Submission Items 2, 5, 9)

| Screenshot # | What to Capture | Link / URL |
| :--- | :--- | :--- |
| **S13** | **Terraform CLI Terminal Evidence** showing `terraform fmt -check`, `terraform init`, `terraform validate`, `terraform plan`, and `terraform apply` outputs | Run locally in PowerShell (`terraform -chdir=terraform ...`) |
| **S14** | **Python Automated Test Terminal Output** showing all 9 tests passing (`Ran 9 tests ... OK`) | Run locally (`python -m unittest discover -s tests -v`) |
| **S15** | **Live Deployed Web Portal (Before Update)** showing the homepage, Red/Blue/White UI, sections, and initial `Build ID` in the browser address bar | `http://utamu-cnw2203-may24bcs4439u-portal.s3-website.eu-north-1.amazonaws.com` |
| **S16** | **Live Deployed Web Portal (After Automated Update)** showing the updated `Build ID` / `Commit SHA` / content change immediately after pushing to `main` | `http://utamu-cnw2203-may24bcs4439u-portal.s3-website.eu-north-1.amazonaws.com` |

