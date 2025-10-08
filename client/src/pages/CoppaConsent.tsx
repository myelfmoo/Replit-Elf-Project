import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useLocation } from "wouter";
import { Shield, CheckCircle2, AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const consentSchema = z.object({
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
  const { toast } = useToast();

  const form = useForm<ConsentForm>({
    resolver: zodResolver(consentSchema),
    defaultValues: {
      parentEmail: "",
      parentConsent: false,
      privacyAccept: false,
    },
  });

  const consentMutation = useMutation({
    mutationFn: async (data: ConsentForm) => {
      await apiRequest("POST", "/api/user/coppa-consent", { parentEmail: data.parentEmail });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Consent Recorded ✓",
        description: "Thank you! Now let's create your elf character.",
      });
      setLocation('/character-create');
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to record consent. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ConsentForm) => {
    consentMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-ocean flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="card-3d p-10">
          {/* Header */}
          <div className="text-center space-y-4 mb-8">
            <div className="flex justify-center">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center shadow-subtle">
                <Shield className="w-10 h-10 text-blue-600" />
              </div>
            </div>
            <h1 className="text-3xl font-display font-bold text-gray-900">PERMISSION REQUIRED</h1>
            <p className="text-gray-600">
              We keep your child safe online (COPPA Compliant)
            </p>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center justify-center gap-3 mb-10">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold shadow-subtle ${
              step >= 1 ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              1
            </div>
            <div className={`h-2 w-16 rounded-full ${step >= 2 ? 'bg-blue-500' : 'bg-gray-200'}`} />
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold shadow-subtle ${
              step >= 2 ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              2
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {step === 1 && (
                <div className="space-y-6 animate-in fade-in-50 duration-300">
                  <div className="bg-blue-50 p-6 rounded-2xl space-y-3">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-6 h-6 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="space-y-2">
                        <p className="font-bold text-gray-900">Why We Need Parent Permission</p>
                        <p className="text-sm text-gray-700 leading-relaxed">
                          Children's Online Privacy Protection Act (COPPA) requires us to get 
                          permission from a parent or guardian before collecting any personal information 
                          from children under 13.
                        </p>
                      </div>
                    </div>
                  </div>

                  <FormField
                    control={form.control}
                    name="parentEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-bold uppercase text-gray-700">Parent/Guardian Email</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            type="email"
                            placeholder="PARENT@EXAMPLE.COM"
                            className="input-pill h-14 text-center"
                            data-testid="input-parent-email"
                          />
                        </FormControl>
                        <FormDescription className="text-center">
                          We'll record your consent to create your child's account
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <button
                    type="button"
                    className="btn-pill-white w-full text-lg"
                    onClick={() => {
                      form.trigger(['parentEmail']).then((valid) => {
                        if (valid) setStep(2);
                      });
                    }}
                    data-testid="button-continue-to-consent"
                  >
                    CONTINUE
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6 animate-in fade-in-50 duration-300">
                  <div className="bg-blue-50 p-6 rounded-2xl space-y-4">
                    <h3 className="font-display font-bold text-xl text-gray-900">What We Collect</h3>
                    <ul className="space-y-3">
                      <li className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-700">Email address (for account creation only)</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-700">Elf character customization choices</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-700">Educational progress and achievements</span>
                      </li>
                    </ul>
                    <p className="text-xs text-gray-600 mt-4 pt-4 border-t border-gray-200">
                      We <strong>never</strong> share your child's information with third parties. 
                      You can request data deletion at any time.
                    </p>
                  </div>

                  <FormField
                    control={form.control}
                    name="parentConsent"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-5 bg-blue-50 rounded-2xl">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="checkbox-parent-consent"
                            className="mt-1"
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel className="text-sm font-bold text-gray-900">
                            I give my consent as a parent or legal guardian
                          </FormLabel>
                          <FormDescription className="text-xs text-gray-600">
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
                            className="mt-1"
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel className="text-sm font-semibold text-gray-900">
                            I accept the Privacy Policy and Terms of Service
                          </FormLabel>
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />

                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      className="btn-pill flex-1 bg-gray-200 text-gray-700 hover:bg-gray-300"
                      onClick={() => setStep(1)}
                      data-testid="button-back"
                    >
                      BACK
                    </button>
                    <button
                      type="submit"
                      className="btn-pill-action flex-1"
                      disabled={consentMutation.isPending}
                      data-testid="button-coppa-continue"
                    >
                      {consentMutation.isPending ? 'SENDING...' : 'SEND'}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
