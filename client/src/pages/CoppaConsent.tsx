import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useLocation } from "wouter";
import { Shield, Mail, CheckCircle2, AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const consentSchema = z.object({
  childEmail: z.string().email("Please enter a valid email"),
  parentEmail: z.string().email("Please enter parent's valid email"),
  parentConsent: z.boolean().refine((val) => val === true, {
    message: "Parental consent is required",
  }),
  privacyAccept: z.boolean().refine((val) => val === true, {
    message: "You must accept the privacy policy",
  }),
});

type ConsentForm = z.infer<typeof consentSchema>;

export default function CoppaConsent() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(1);

  const form = useForm<ConsentForm>({
    resolver: zodResolver(consentSchema),
    defaultValues: {
      childEmail: "",
      parentEmail: "",
      parentConsent: false,
      privacyAccept: false,
    },
  });

  const onSubmit = (data: ConsentForm) => {
    // Store consent data (will be handled by backend in integration phase)
    localStorage.setItem('pendingConsent', JSON.stringify({
      childEmail: data.childEmail,
      parentEmail: data.parentEmail,
      consentDate: new Date().toISOString(),
    }));
    setLocation('/auth');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <Card className="border-2 border-primary/20">
          <CardHeader className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-2xl font-display">Parent Consent Required</CardTitle>
                <CardDescription className="text-base">
                  We keep your child safe online (COPPA Compliant)
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Step Indicator */}
            <div className="flex items-center justify-center gap-2 mb-6">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                step >= 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}>
                1
              </div>
              <div className={`h-1 w-12 ${step >= 2 ? 'bg-primary' : 'bg-muted'}`} />
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                step >= 2 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}>
                2
              </div>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {step === 1 && (
                  <div className="space-y-6 animate-in fade-in-50 duration-300">
                    <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-5 h-5 text-chart-2 mt-0.5" />
                        <div className="space-y-1">
                          <p className="font-semibold text-sm">Why We Need Parent Permission</p>
                          <p className="text-sm text-muted-foreground">
                            Children's Online Privacy Protection Act (COPPA) requires us to get 
                            permission from a parent or guardian before collecting any personal information 
                            from children under 13.
                          </p>
                        </div>
                      </div>
                    </div>

                    <FormField
                      control={form.control}
                      name="childEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base">Child's Email</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="email"
                              placeholder="child@example.com"
                              className="h-12"
                              data-testid="input-child-email"
                            />
                          </FormControl>
                          <FormDescription>
                            This will be used to create your child's account
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="parentEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base">Parent/Guardian Email</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="email"
                              placeholder="parent@example.com"
                              className="h-12"
                              data-testid="input-parent-email"
                            />
                          </FormControl>
                          <FormDescription>
                            We'll send a verification email to confirm your consent
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button 
                      type="button"
                      size="lg" 
                      className="w-full h-12"
                      onClick={() => {
                        form.trigger(['childEmail', 'parentEmail']).then((valid) => {
                          if (valid) setStep(2);
                        });
                      }}
                      data-testid="button-continue-to-consent"
                    >
                      Continue
                      <CheckCircle2 className="ml-2 w-5 h-5" />
                    </Button>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6 animate-in fade-in-50 duration-300">
                    <div className="bg-primary/5 p-6 rounded-lg space-y-4">
                      <h3 className="font-display font-semibold text-lg">What We Collect</h3>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-chart-3 mt-0.5" />
                          <span>Email address (for account creation only)</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-chart-3 mt-0.5" />
                          <span>Elf character customization choices</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-chart-3 mt-0.5" />
                          <span>Educational progress and achievements</span>
                        </li>
                      </ul>
                      <p className="text-xs text-muted-foreground mt-4">
                        We <strong>never</strong> share your child's information with third parties. 
                        You can request data deletion at any time.
                      </p>
                    </div>

                    <FormField
                      control={form.control}
                      name="parentConsent"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-4 border-2 border-primary/20 rounded-lg">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-parent-consent"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel className="text-sm font-semibold">
                              I give my consent as a parent or legal guardian
                            </FormLabel>
                            <FormDescription className="text-xs">
                              I understand what information will be collected and how it will be used
                            </FormDescription>
                            <FormMessage />
                          </div>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="privacyAccept"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-privacy-policy"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel className="text-sm">
                              I accept the Privacy Policy and Terms of Service
                            </FormLabel>
                            <FormMessage />
                          </div>
                        </FormItem>
                      )}
                    />

                    <div className="flex gap-3">
                      <Button 
                        type="button"
                        variant="outline"
                        size="lg"
                        className="flex-1 h-12"
                        onClick={() => setStep(1)}
                        data-testid="button-back"
                      >
                        Back
                      </Button>
                      <Button 
                        type="submit"
                        size="lg"
                        className="flex-1 h-12"
                        data-testid="button-submit-consent"
                      >
                        <Mail className="mr-2 w-5 h-5" />
                        Verify & Continue
                      </Button>
                    </div>
                  </div>
                )}
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
