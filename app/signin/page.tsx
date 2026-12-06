import { AuthLayout } from "../../components/organisms/AuthLayout";
import { AuthForm } from "../../components/organisms/AuthForm";

export default function SignInPage() {
  return (
    <AuthLayout>
      <AuthForm type="signin" />
    </AuthLayout>
  );
}
