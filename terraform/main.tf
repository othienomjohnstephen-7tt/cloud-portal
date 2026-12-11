locals {
  oidc_provider_arn = var.create_oidc_provider ? aws_iam_openid_connect_provider.github[0].arn : var.existing_oidc_provider_arn
}

# 1. Amazon S3 Bucket for Static Website Hosting
resource "aws_s3_bucket" "portal" {
  bucket        = var.bucket_name
  force_destroy = var.force_destroy

  tags = {
    Name = "${var.project_name}-${var.environment}-website"
  }
}

# Enable object versioning for safe rollback and auditability
resource "aws_s3_bucket_versioning" "portal" {
  bucket = aws_s3_bucket.portal.id

  versioning_configuration {
    status = "Enabled"
  }
}

# Enforce server-side encryption at rest (SSE-S3)
resource "aws_s3_bucket_server_side_encryption_configuration" "portal" {
  bucket = aws_s3_bucket.portal.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

# Configure static website entry and custom 404 error documents
resource "aws_s3_bucket_website_configuration" "portal" {
  bucket = aws_s3_bucket.portal.id

  index_document {
    suffix = "index.html"
  }

  error_document {
    key = "error.html"
  }
}

# Permit public read bucket policy exclusively for static website hosting while blocking ACLs
resource "aws_s3_bucket_public_access_block" "portal" {
  bucket = aws_s3_bucket.portal.id

  block_public_acls       = true
  ignore_public_acls      = true
  block_public_policy     = false
  restrict_public_buckets = false
}

# Least-privilege public read policy scoped only to s3:GetObject
data "aws_iam_policy_document" "portal_public_read" {
  statement {
    sid       = "AllowPublicReadWebsiteObjects"
    effect    = "Allow"
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.portal.arn}/*"]

    principals {
      type        = "*"
      identifiers = ["*"]
    }
  }
}

resource "aws_s3_bucket_policy" "portal" {
  bucket = aws_s3_bucket.portal.id
  policy = data.aws_iam_policy_document.portal_public_read.json

  depends_on = [aws_s3_bucket_public_access_block.portal]
}

# 2. GitHub Actions OpenID Connect (OIDC) Provider & Least-Privilege IAM Role
resource "aws_iam_openid_connect_provider" "github" {
  count = var.create_oidc_provider ? 1 : 0

  url             = "https://token.actions.githubusercontent.com"
  client_id_list  = ["sts.amazonaws.com"]
  thumbprint_list = [
    "6938fd4d98bab03faadb97b34396831e3780aea1",
    "1c58a3a8518e8759bf075b76b750d4f2df264fcd",
    "cabd2a79a1076a31f21d253635cb039d4329a5e8",
    "ab9d0263244dd0326eb67015705a667e79cfe998"
  ]

  tags = {
    Name = "${var.project_name}-github-oidc-provider"
  }
}

data "aws_iam_policy_document" "github_actions_trust" {
  statement {
    sid     = "AllowGitHubActionsOIDCAssumeRole"
    effect  = "Allow"
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [local.oidc_provider_arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringLike"
      variable = "token.actions.githubusercontent.com:sub"
      values = [
        "repo:${var.github_owner}/${var.github_repo}:ref:refs/heads/${var.deploy_branch}",
        "repo:${var.github_owner}@*/${var.github_repo}@*:ref:refs/heads/${var.deploy_branch}",
      ]
    }
  }
}

resource "aws_iam_role" "github_actions_deploy" {
  name               = "${var.project_name}-${var.environment}-gha-deploy-role"
  assume_role_policy = data.aws_iam_policy_document.github_actions_trust.json
  description        = "Least-privilege IAM role assumed by GitHub Actions via OIDC to deploy portal assets to S3."

  tags = {
    Name = "${var.project_name}-${var.environment}-gha-deploy-role"
  }
}

data "aws_iam_policy_document" "github_actions_s3_deploy" {
  statement {
    sid       = "AllowListPortalBucket"
    effect    = "Allow"
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.portal.arn]
  }

  statement {
    sid    = "AllowManagePortalObjects"
    effect = "Allow"
    actions = [
      "s3:GetObject",
      "s3:PutObject",
      "s3:DeleteObject"
    ]
    resources = ["${aws_s3_bucket.portal.arn}/*"]
  }
}

resource "aws_iam_role_policy" "github_actions_s3_deploy" {
  name   = "${var.project_name}-${var.environment}-s3-deploy-policy"
  role   = aws_iam_role.github_actions_deploy.id
  policy = data.aws_iam_policy_document.github_actions_s3_deploy.json
}

