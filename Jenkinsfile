pipeline {
  agent any

  options { timestamps() }

  environment {
    // ID du token Git pour le checkout
    GIT_CREDENTIALS_ID = 'token-git-jenkins'
    // ID de la clé SSH pour se connecter aux serveurs
    SSH_CRED_ID       = 'my-ssh-key'

    // IPs hardcodées (court-terme)
    BACK_HOST = '52.47.126.104'
    FRONT_HOST = '13.36.167.76'

    // Tags Docker à déployer (cohérent avec tes jobs enfant)
    DOCKER_TAG = 'v0'
  }

  stages {

    stage('Clone Repository') {
      steps {
        git branch: 'develop', credentialsId: env.GIT_CREDENTIALS_ID, url: 'https://github.com/radomala/morning-news.git'
      }
    }

    // On appelle les pipelines existants qui build & push les images
    stage('Backend Pipeline') {
      steps {
        dir('backend') {
          script {
            // Si tes jobs enfants acceptent un paramètre DOCKER_TAG, on le passe ;
            // sinon enlève "parameters".
            build job: 'pipeline-preprod-backend', parameters: [
              string(name: 'DOCKER_TAG', value: env.DOCKER_TAG)
            ]
          }
        }
      }
    }

    stage('Frontend Pipeline') {
      steps {
        dir('frontend') {
          script {
            build job: 'pipeline-preprod-frontend', parameters: [
              string(name: 'DOCKER_TAG', value: env.DOCKER_TAG)
              // Tu peux aussi passer NEXT_PUBLIC_API_URL si le job enfant le propose en paramètre.
            ]
          }
        }
      }
    }

    // Déploiement ultra simple par SSH : docker pull / rm / run
    stage('Deploy backend') {
      steps {
        script {
          withCredentials([sshUserPrivateKey(credentialsId: env.SSH_CRED_ID, keyFileVariable: 'SSH_KEY_FILE', usernameVariable: 'SSH_USER')]) {
            sh """
              ssh -i "$SSH_KEY_FILE" -o StrictHostKeyChecking=no "$SSH_USER@${env.BACK_HOST}" '
                set -e
                docker pull avengersa/backend:${DOCKER_TAG}
                docker rm -f backend || true
                docker run -d --name backend --restart=always -p 3000:3000 avengersa/backend:${DOCKER_TAG}
              '
            """
          }
        }
      }
    }

    stage('Deploy frontend') {
      steps {
        script {
          withCredentials([sshUserPrivateKey(credentialsId: env.SSH_CRED_ID, keyFileVariable: 'SSH_KEY_FILE', usernameVariable: 'SSH_USER')]) {
            sh """
              ssh -i "$SSH_KEY_FILE" -o StrictHostKeyChecking=no "$SSH_USER@${env.FRONT_HOST}" '
                set -e
                docker pull avengersa/frontend:${DOCKER_TAG}
                docker rm -f frontend || true
                docker run -d --name frontend --restart=always -p 3001:3000 avengersa/frontend:${DOCKER_TAG}
              '
            """
          }
        }
      }
    }
  }

  post {
    always {
      echo 'Pipeline terminé.'
    }
  }
}
