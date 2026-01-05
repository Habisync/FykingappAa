"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import { Eye, EyeOff, Mail, Lock, User, AlertCircle, CheckCircle } from 'lucide-react'
import { usePasswordStrength } from '@/lib/hooks/use-password-strength'
import { createClient } from '@/lib/supabase/client'
import { useAdvancedToast } from '@/lib/hooks/use-toast-advanced'
import { z } from 'zod'

const signupSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  agreeToTerms: z.boolean().refine(val => val === true, 'You must agree to the terms and conditions')
})

type SignupFormData = z.infer<typeof signupSchema>
type SignupErrors = Partial<Record<keyof SignupFormData, string>>

export default function SignupPage() {
  const router = useRouter()
  const { info, error, success } = useAdvancedToast()
  const supabase = createClient()
  const { calculateStrength, generatePassword, validatePassword } = usePasswordStrength()

  const [formData, setFormData] = useState<SignupFormData>({
    email: '',
    password: '',
    fullName: '',
    agreeToTerms: false
  })

  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState<ReturnType<typeof calculateStrength>>({
    score: 0,
    feedback: [],
    strength: 'weak',
    color: 'bg-red-500',
    percentage: 0
  })
  const [errors, setErrors] = useState<SignupErrors>({})
  const [showPasswordGenerator, setShowPasswordGenerator] = useState(false)

  const handleInputChange = (field: keyof SignupFormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))

    // Clear error when user starts typing
    if (field in errors) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }

    // Update password strength in real-time
    if (field === 'password' && typeof value === 'string') {
      setPasswordStrength(calculateStrength(value))
    }
  }

  const generateSecurePassword = () => {
    const newPassword = generatePassword({
      length: 16,
      includeUppercase: true,
      includeLowercase: true,
      includeNumbers: true,
      includeSpecialChars: true
    })
    
    setFormData(prev => ({ ...prev, password: newPassword }))
    setPasswordStrength(calculateStrength(newPassword))
    setShowPassword(true)
    
    info(
      "Password Generated",
      "A strong password has been generated. Make sure to save it in a password manager."
    )
  }

  const validateForm = (): boolean => {
    try {
      signupSchema.parse(formData)
      return true
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Partial<SignupFormData> = {}
        error.errors.forEach(err => {
          if (err.path.length > 0) {
            const field = err.path[0] as keyof SignupFormData
            newErrors[field] = err.message as any
          }
        })
        setErrors(newErrors as any)
      }
      return false
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    if (!validatePassword(formData.password)) {
      error(
        "Weak Password",
        "Please choose a stronger password that meets all requirements."
      )
      return
    }

    setIsLoading(true)

    try {
      const { error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName,
            username: formData.email.split('@')[0],
          }
        }
      })

      if (error) {
        throw error
      }

      success(
        "Account Created!",
        "Please check your email to verify your account."
      )

      router.push('/auth/verify-email')
    } catch (error: any) {
      console.error('Signup error:', error)
      error(
        "Signup Failed",
        error.message || "An error occurred during signup. Please try again."
      )
    } finally {
      setIsLoading(false)
    }
  }

  const getPasswordStrengthColor = () => {
    switch (passwordStrength.strength) {
      case 'very-strong': return 'text-green-500'
      case 'strong': return 'text-blue-500'
      case 'good': return 'text-yellow-500'
      case 'fair': return 'text-orange-500'
      case 'weak': return 'text-red-500'
      default: return 'text-gray-500'
    }
  }

  const getPasswordStrengthText = () => {
    switch (passwordStrength.strength) {
      case 'very-strong': return 'Very Strong'
      case 'strong': return 'Strong'
      case 'good': return 'Good'
      case 'fair': return 'Fair'
      case 'weak': return 'Weak'
      default: return 'Enter Password'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full flex items-center justify-center mb-4">
              <User className="w-6 h-6 text-white" />
            </div>
            <CardTitle className="text-2xl text-white">Create Account</CardTitle>
            <CardDescription className="text-slate-400">
              Join our community and start your journey
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-slate-300">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    className="pl-10 bg-slate-700/50 border-slate-600 text-white placeholder-slate-400"
                    disabled={isLoading}
                  />
                </div>
                {errors.fullName && (
                  <p className="text-sm text-red-400 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    {errors.fullName}
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-300">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="pl-10 bg-slate-700/50 border-slate-600 text-white placeholder-slate-400"
                    disabled={isLoading}
                  />
                </div>
                {errors.email && (
                  <p className="text-sm text-red-400 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-slate-300">Password</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPasswordGenerator(!showPasswordGenerator)}
                    className="text-purple-400 hover:text-purple-300 h-auto p-0"
                  >
                    Generate Strong Password
                  </Button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    className="pl-10 pr-10 bg-slate-700/50 border-slate-600 text-white placeholder-slate-400"
                    disabled={isLoading}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-2 text-slate-400 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
                
                {/* Password Strength Indicator */}
                {formData.password && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-medium ${getPasswordStrengthColor()}`}>
                        {getPasswordStrengthText()}
                      </span>
                      <span className="text-sm text-slate-400">
                        {passwordStrength.percentage}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${passwordStrength.color}`}
                        style={{ width: `${passwordStrength.percentage}%` }}
                      />
                    </div>
                    
                    {/* Password Requirements */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        <CheckCircle className={`h-3 w-3 ${formData.password.length >= 8 ? 'text-green-400' : 'text-slate-500'}`} />
                        <span className={formData.password.length >= 8 ? 'text-green-400' : 'text-slate-400'}>
                          At least 8 characters
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <CheckCircle className={`h-3 w-3 ${/[A-Z]/.test(formData.password) ? 'text-green-400' : 'text-slate-500'}`} />
                        <span className={/[A-Z]/.test(formData.password) ? 'text-green-400' : 'text-slate-400'}>
                          Uppercase letter
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <CheckCircle className={`h-3 w-3 ${/[a-z]/.test(formData.password) ? 'text-green-400' : 'text-slate-500'}`} />
                        <span className={/[a-z]/.test(formData.password) ? 'text-green-400' : 'text-slate-400'}>
                          Lowercase letter
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <CheckCircle className={`h-3 w-3 ${/\d/.test(formData.password) ? 'text-green-400' : 'text-slate-500'}`} />
                        <span className={/\d/.test(formData.password) ? 'text-green-400' : 'text-slate-400'}>
                          Number
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <CheckCircle className={`h-3 w-3 ${/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.password) ? 'text-green-400' : 'text-slate-500'}`} />
                        <span className={/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.password) ? 'text-green-400' : 'text-slate-400'}>
                          Special character
                        </span>
                      </div>
                    </div>
                  </div>
                )}
                
                {errors.password && (
                  <p className="text-sm text-red-400 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Password Generator */}
              {showPasswordGenerator && (
                <div className="p-4 bg-slate-700/50 rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-300">Generated Password</span>
                    <Button
                      type="button"
                      onClick={generateSecurePassword}
                      className="bg-purple-500 hover:bg-purple-600 text-white"
                    >
                      Generate New
                    </Button>
                  </div>
                  <div className="p-3 bg-slate-800 rounded border border-slate-600">
                    <code className="text-sm text-purple-400 break-all">{formData.password}</code>
                  </div>
                  <p className="text-xs text-slate-400">
                    Save this password in a secure password manager
                  </p>
                </div>
              )}

              {/* Terms Agreement */}
              <div className="space-y-2">
                <div className="flex items-start space-x-2">
                  <Checkbox
                    id="agreeToTerms"
                    checked={formData.agreeToTerms}
                    onCheckedChange={(checked) => handleInputChange('agreeToTerms', checked as boolean)}
                    disabled={isLoading}
                  />
                  <Label htmlFor="agreeToTerms" className="text-sm text-slate-300 leading-relaxed">
                    I agree to the{' '}
                    <Link href="/terms" className="text-purple-400 hover:text-purple-300 underline">
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link href="/privacy" className="text-purple-400 hover:text-purple-300 underline">
                      Privacy Policy
                    </Link>
                  </Label>
                </div>
                {errors.agreeToTerms && (
                  <p className="text-sm text-red-400 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    {errors.agreeToTerms}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600 text-white font-medium"
                disabled={isLoading || !validatePassword(formData.password)}
              >
                {isLoading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </form>

            <Separator className="bg-slate-700" />

            {/* Social Login */}
            <div className="space-y-3">
              <Button
                type="button"
                variant="outline"
                className="w-full border-slate-600 text-slate-300 hover:bg-slate-700"
                onClick={() => {/* TODO: Implement Google OAuth */}}
              >
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </Button>
            </div>

            {/* Login Link */}
            <div className="text-center">
              <p className="text-slate-400">
                Already have an account?{' '}
                <Link href="/auth/login" className="text-purple-400 hover:text-purple-300 font-medium">
                  Sign In
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
