provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = var.project_name
      Course      = "CNW2203"
      Environment = var.environment
      ManagedBy   = "Terraform"
      Owner       = var.student_name
      StudentID   = var.student_reg_no
    }
  }
}

