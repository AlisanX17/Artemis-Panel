import '@/styles/glass.css'
import { cn } from '@/lib/utils'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { LoaderCircleIcon } from 'lucide-react'
import * as React from 'react'

const buttonVariants = cva(
  'inline-flex cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'lg-btn lg-solid lg-blue',
        destructive: 'lg-btn lg-solid lg-red',
        secondary: 'lg-btn lg-solid lg-violet',
        outline: 'lg-btn lg-tint',
        ghost: 'lg-btn lg-ghost',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-5 py-2',
        sm: 'h-9 px-3.5 [&>svg]:w-5 [&>svg]:h-5',
        lg: 'h-11 px-8',
        icon: 'h-7 w-7 [&>svg]:w-4 [&>svg]:h-4 [&>svg]:stroke-[1.75px]',
        'icon-md': 'h-9 w-9 [&>svg]:w-4 [&>svg]:h-4 [&>svg]:stroke-[1.75px]',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
  isLoading?: boolean
  loadingText?: string
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild = false, isLoading = false, loadingText, children, disabled, ...rest }, ref) => {
  const Comp = isLoading ? 'button' : asChild ? Slot : 'button'
  const content = isLoading ? (
    <>
      <LoaderCircleIcon className="h-5 w-5 animate-spin" />
      {loadingText}
    </>
  ) : (
    children
  )
  return (
    <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} disabled={disabled || isLoading} {...rest}>
      {content}
    </Comp>
  )
})
Button.displayName = 'Button'

export { Button, buttonVariants }
