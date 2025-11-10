import AuthModal from '@/components/AuthModal'; // if alias fails use relative path like '../../components/AuthModal'

export default function AuthPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-emerald-900/40">
      <AuthModal />
    </div>
  );
}