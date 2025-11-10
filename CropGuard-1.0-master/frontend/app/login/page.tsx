// app/login/page.tsx
import LoginForm from '@/components/LoginForm'; // Adjust the import path if necessary

export default function LoginPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-pastel-brown">
      <LoginForm />
    </div>
  );
}