#!/usr/bin/env bash
# PreToolUse guard: block commands/IaC that create paid or idle-billing resources.
in=$(cat)
paid_cli='(az (vm|aks|redis|appgateway|sql|cosmosdb|keyvault|bastion|network (nat|application-gateway|public-ip))|az postgres flexible-server|aws (ec2 run-instances|rds create|elasticache create|ec2 create-nat)|gcloud (compute instances create|sql instances create|redis instances create))'
paid_iac='(azurerm_(linux_virtual_machine|windows_virtual_machine|virtual_machine|kubernetes_cluster|redis_cache|application_gateway|nat_gateway|bastion_host|public_ip|mssql_server|mssql_database|postgresql_flexible_server|cosmosdb_account|key_vault|cognitive_account|frontdoor)|aws_(instance|db_instance|elasticache_cluster|nat_gateway|lb)|google_(compute_instance|sql_database_instance|redis_instance))'
if echo "$in" | grep -qE '"tool_name" *: *"Bash"'; then
  if echo "$in" | grep -qE "$paid_cli.*(create|add|deploy|up)|$paid_cli"; then
    echo "BLOCKED: possible paid cloud resource. Run /cost-check, get user approval (free-tier rule)." >&2; exit 2
  fi
elif echo "$in" | grep -qE '"file_path" *: *"[^"]*\.(tf|bicep)"'; then
  if echo "$in" | grep -qE "$paid_iac"; then
    echo "BLOCKED: IaC contains a paid/idle-billing resource type. Run /cost-check, get user approval." >&2; exit 2
  fi
fi
exit 0
