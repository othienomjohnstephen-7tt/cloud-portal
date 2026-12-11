variable "aws_region" {
  description = "AWS region where the static portal bucket and IAM resources are provisioned."
  type        = string
  default     = "eu-north-1"
}

variable "project_name" {
  description = "Project identifier used for resource naming and tagging."
  type        = string
  default     = "cloud-portal"
}

variable "environment" {
  description = "Deployment environment name (e.g. prod, staging)."
  type        = string
  default     = "prod"
}

variable "bucket_name" {
  description = "Globally unique Amazon S3 bucket name for static website hosting."
  type        = string
  default     = "utamu-cnw2203-may24bcs4439u-portal"
}

variable "force_destroy" {
  description = "Allow Terraform destroy to remove bucket objects when tearing down the demo environment."
  type        = bool
  default     = true
}

variable "github_owner" {
  description = "GitHub repository owner/username allowed to assume the deployment role via OIDC."
  type        = string
  default     = "othienomjohnstephen-7tt"
}

variable "github_repo" {
  description = "GitHub repository name allowed to assume the deployment role via OIDC."
  type        = string
  default     = "cloud-portal"
}

variable "deploy_branch" {
  description = "Protected branch permitted to deploy to AWS via GitHub Actions OIDC."
  type        = string
  default     = "main"
}

variable "create_oidc_provider" {
  description = "Set to false if the AWS account already has an IAM OIDC provider for token.actions.githubusercontent.com."
  type        = bool
  default     = true
}

variable "existing_oidc_provider_arn" {
  description = "Existing GitHub OIDC provider ARN when create_oidc_provider is false."
  type        = string
  default     = ""
}

variable "student_name" {
  description = "Student author name for resource tagging."
  type        = string
  default     = "Othieno M johnStephen"
}

variable "student_reg_no" {
  description = "Student registration number for resource tagging."
  type        = string
  default     = "MAY24/BCS/4439U"
}

