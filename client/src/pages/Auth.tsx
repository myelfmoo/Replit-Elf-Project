import { SiApple, SiGoogle, SiFacebook } from "react-icons/si";
import { Mail } from "lucide-react";

export default function Auth() {
  const handleSocialLogin = (provider: string) => {
    // Implemented with Replit Auth - redirects handled by backend
    window.location.href = `/api/login?provider=${provider}`;
  };

  const handleEmailLogin = () => {
    // Email/password flow
    window.location.href = '/api/login?provider=email';
  };

  return (
    <div className="min-h-screen bg-gradient-ocean flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="card-3d p-10">
          {/* Header */}
          <div className="text-center space-y-4 mb-10">
            <h1 className="text-3xl md:text-4xl font-display font-extrabold text-gray-900">
              LOG IN
            </h1>
            <p className="text-gray-600">
              Welcome back! Please log in with your email and password.
            </p>
          </div>

          {/* Login Buttons */}
          <div className="space-y-4">
            <button
              className="btn-pill w-full bg-black text-white hover:bg-gray-800 flex items-center justify-center gap-3"
              onClick={() => handleSocialLogin('apple')}
              data-testid="button-login-apple"
            >
              <SiApple className="w-5 h-5" />
              Continue with Apple
            </button>

            <button
              className="btn-pill w-full bg-white text-gray-900 hover:bg-gray-50 flex items-center justify-center gap-3 border-2 border-gray-200"
              onClick={() => handleSocialLogin('google')}
              data-testid="button-login-google"
            >
              <SiGoogle className="w-5 h-5" />
              Continue with Google
            </button>

            <button
              className="btn-pill w-full bg-blue-600 text-white hover:bg-blue-700 flex items-center justify-center gap-3"
              onClick={() => handleSocialLogin('facebook')}
              data-testid="button-login-facebook"
            >
              <SiFacebook className="w-5 h-5" />
              Continue with Facebook
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t-2 border-gray-200"></div>
              </div>
              <div className="relative flex justify-center">
                <span className="px-4 bg-white text-sm font-bold text-gray-500 rounded-full">OR</span>
              </div>
            </div>

            <button
              className="btn-pill w-full bg-blue-500 text-white hover:bg-blue-600 flex items-center justify-center gap-3"
              onClick={handleEmailLogin}
              data-testid="button-login-email"
            >
              <Mail className="w-5 h-5" />
              Continue with Email
            </button>
          </div>

          {/* Footer */}
          <p className="text-xs text-center text-gray-500 mt-8">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}
