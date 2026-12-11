# Cloud Architecture Explanation (Submission Item 4)

## Architecture Diagram
See `architecture-diagram.png` and `architecture-diagram.svg` in this folder.

## Component Relationships
1. **Developer Workstation:** Hosts the web application (`app/`), automated test suite (`tests/test_portal.py`), Terraform IaC configurations (`terraform/`), and GitHub Actions workflows (`.github/workflows/`). `.gitignore` prevents local `.terraform/` and `*.tfstate*` files from entering version control.
2. **GitHub Repository (`othienomjohnstephen-7tt/cloud-portal`):** Single source of truth for application code, IaC, tests, and documentation.
3. **GitHub Actions CI (`ci.yml`):** Triggers on every push and pull request to `main`, verifying JavaScript syntax (`node --check`), running the 9-case Python `unittest` suite, and running `terraform fmt -check`, `terraform init -backend=false`, and `terraform validate`.
4. **GitHub Actions CD (`cd.yml`):** Triggers on merges/pushes to `main`. Enforces a `verify-before-deploy` CI gate before `deploy-to-aws` stamps build metadata into `app/version.json`, exchanges a signed GitHub OIDC JWT with AWS STS for temporary credentials (no permanent AWS keys), syncs `app/` to Amazon S3, and verifies live `HTTP 200` accessibility.
5. **Terraform IaC (`terraform/`):** Declaratively provisions the Amazon S3 website bucket (`utamu-cnw2203-may24bcs4439u-portal`), static website configuration, object versioning, SSE-S3 AES256 encryption, public read policy, GitHub OIDC provider (`token.actions.githubusercontent.com`), and least-privilege IAM deployment role (`cloud-portal-prod-gha-deploy-role`) in `eu-north-1`.
6. **End Users:** Access the deployed portal directly via the Amazon S3 website endpoint (`http://utamu-cnw2203-may24bcs4439u-portal.s3-website.eu-north-1.amazonaws.com`).

