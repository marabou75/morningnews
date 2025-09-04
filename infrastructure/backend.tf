terraform {
  backend "s3" {
    bucket = "devops-dev-unique-2"
    key    = "application/terraform.tfstate"
    region = "eu-west-3"
  }
}