pipeline {
    agent any

    stages {
        stage('Deploy & Build on EC2') {
            steps {
                sshagent(credentials: ['new-parnter-ec2-ssh-key']) {
                    sh '''
                        ssh -o StrictHostKeyChecking=no yohannis@3.15.214.232 "
                          cd /home/yohannis/partner-app-react &&
                          git pull &&
                          /usr/bin/pnpm install --frozen-lockfile &&
                          /usr/bin/pnpm build &&
                          pm2 reload ecosystem.config.js --env production || pm2 start ecosystem.config.js --env production
                        "
                    '''
                }
            }
        }

        stage('Verify Deployment') {
            steps {
                script {
                    def response = sh(
                        script: "curl -L -s -o /dev/null -w '%{http_code}' http://3.15.214.232:8888",
                        returnStdout: true
                    ).trim()

                    if (response != '200') {
                        error "Health check failed! Expected 200, got ${response}"
                    } else {
                        echo "✅ App is running correctly on EC2 (HTTP ${response})"
                    }
                }
            }
        }
    }
}
