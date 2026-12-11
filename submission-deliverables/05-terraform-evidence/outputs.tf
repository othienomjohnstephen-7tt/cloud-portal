output "aws_region" {
  description = "AWS region hosting the portal resources."
  value       = var.aws_region
}

output "s3_bucket_name" {
  description = "Provisioned S3 bucket name for GitHub Actions variable S3_BUCKET_NAME."
  value       = aws_s3_bucket.portal.bucket
}

output "s3_bucket_arn" {
  description = "ARN of the provisioned S3 bucket."
  value       = aws_s3_bucket.portal.arn
}

output "website_endpoint" {
  description = "Amazon S3 static website endpoint hostname."
  value       = aws_s3_bucket_website_configuration.portal.website_endpoint
}

output "website_url" {
  description = "Public HTTP URL of the deployed cloud portal."
  value       = "http://${aws_s3_bucket_website_configuration.portal.website_endpoint}"
}

output "oidc_provider_arn" {
  description = "ARN of the GitHub Actions OIDC identity provider."
  value       = local.oidc_provider_arn
}

output "github_actions_role_arn" {
  description = "IAM Role ARN to configure as GitHub Actions variable AWS_ROLE_ARN."
  value       = aws_iam_role.github_actions_deploy.arn
}

