all:
  hosts:
    backend:
      ansible_host: "${server_backend_ip}"
      ansible_user: ubuntu
      ansible_ssh_private_key_file: "/home/rose/.ssh/paire_cle_mn_aws.pem"
    frontend:
      ansible_host: "${server_frontend_ip}"
      ansible_user: ubuntu
      ansible_ssh_private_key_file: "/home/rose/.ssh/paire_cle_mn_aws.pem"
    prometheus:
      ansible_host: "${server_prometheus_ip}"
      ansible_user: ubuntu
      ansible_ssh_private_key_file: "/home/rose/.ssh/paire_cle_mn_aws.pem"
    grafana:
      ansible_host: "${server_grafana_ip}"
      ansible_user: ubuntu
      ansible_ssh_private_key_file: "/home/rose/.ssh/paire_cle_mn_aws.pem"
