import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SiApple, SiGoogle, SiFacebook } from "react-icons/si";
import { Mail } from "lucide-react";
import { useLocation } from "wouter";

export default function Auth() {
  const [, setLocation] = useLocation();

  const handleSocialLogin = (provider: string) => {
    // Will be implemented with Replit Auth in backend integration
    console.log(`Login with ${provider}`);
    // For now, simulate login and go to character creation
    setLocation('/character-create');
  };

  const handleEmailLogin = () => {
    // Email/password flow (will be implemented in backend)
    setLocation('/character-create');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <Card className="border-2">
          <CardHeader className="space-y-2 text-center">
            <CardTitle className="text-3xl font-display">Welcome Back!</CardTitle>
            <CardDescription className="text-base">
              Choose how you'd like to sign in
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Social Login Buttons */}
            <div className="space-y-3">
              <Button 
                variant="outline"
                size="lg"
                className="w-full h-14 text-base font-semibold border-2 hover:border-primary/50"
                onClick={() => handleSocialLogin('apple')}
                data-testid="button-login-apple"
              >
                <SiApple className="mr-3 w-5 h-5" />
                Continue with Apple
              </Button>

              <Button 
                variant="outline"
                size="lg"
                className="w-full h-14 text-base font-semibold border-2 hover:border-primary/50"
                onClick={() => handleSocialLogin('google')}
                data-testid="button-login-google"
              >
                <SiGoogle className="mr-3 w-5 h-5" />
                Continue with Google
              </Button>

              <Button 
                variant="outline"
                size="lg"
                className="w-full h-14 text-base font-semibold border-2 hover:border-primary/50"
                onClick={() => handleSocialLogin('facebook')}
                data-testid="button-login-facebook"
              >
                <SiFacebook className="mr-3 w-5 h-5" />
                Continue with Facebook
              </Button>
            </div>

            <div className="relative">
              <Separator className="my-4" />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-3 text-xs text-muted-foreground">
                OR
              </span>
            </div>

            {/* Email Login */}
            <Button 
              size="lg"
              className="w-full h-14 text-base font-semibold"
              onClick={handleEmailLogin}
              data-testid="button-login-email"
            >
              <Mail className="mr-3 w-5 h-5" />
              Continue with Email
            </Button>

            {/* Footer */}
            <p className="text-xs text-center text-muted-foreground pt-4">
              By continuing, you agree to our Terms of Service and Privacy Policy
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
