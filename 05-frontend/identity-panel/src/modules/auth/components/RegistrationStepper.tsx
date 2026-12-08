import { useTranslation } from 'react-i18next';
import { CheckIcon } from '@/core/icons';
import { cn } from '@/core/utils/cn';
import type { SignUpStep } from '../store/auth-flow.store';

interface RegistrationStepperProps {
  currentStep: SignUpStep;
}

export function RegistrationStepper({ currentStep }: RegistrationStepperProps) {
  const { t } = useTranslation();

  const steps: Array<{ step: SignUpStep; label: string }> = [
    { step: 1, label: t('auth.stepAccountInfo') },
    { step: 2, label: t('auth.stepSecurity') },
    { step: 3, label: t('auth.stepVerify') },
  ];

  return (
    <nav aria-label={t('auth.registrationProgress')} className="mb-6">
      <ol className="grid grid-cols-3 gap-2">
        {steps.map(({ step, label }) => {
          const isDone = currentStep > step;
          const isActive = currentStep === step;
          return (
            <li key={step} className="flex flex-col items-center gap-1.5 text-center">
              <div
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold transition-colors',
                  isDone && 'border-success bg-success text-success-foreground',
                  isActive && 'border-primary bg-primary text-primary-foreground',
                  !isDone && !isActive && 'border-border bg-muted text-muted-foreground'
                )}
                aria-current={isActive ? 'step' : undefined}
              >
                {isDone ? <CheckIcon className="h-3.5 w-3.5" aria-hidden="true" /> : step}
              </div>
              <span
                className={cn(
                  'text-xs',
                  isActive ? 'font-medium text-foreground' : 'text-muted-foreground'
                )}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
