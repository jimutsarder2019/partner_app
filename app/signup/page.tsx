import { AuthLayout } from "../../components/organisms/AuthLayout"
import { AuthForm } from "../../components/organisms/AuthForm"

export default function SignUpPage() {
  return (
    <AuthLayout>
      <AuthForm type="signup" />
    </AuthLayout>
  )
}
