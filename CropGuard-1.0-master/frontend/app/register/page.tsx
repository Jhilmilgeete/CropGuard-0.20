"use client";

import AuthModal from "@/components/AuthModal";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();

  const handleClose = () => {
    router.push("/");
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: "#ffffff" }}
    >
      <AuthModal isOpen={true} onClose={handleClose} />
    </div>
  );
}
