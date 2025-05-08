import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters long')
})

export const registerSchema = z
  .object({
    firstName: z.string().min(2, 'First name must be at least 2 characters long'),
    lastName: z.string().min(2, 'Last name must be at least 2 characters long'),
    email: z.string().email('Invalid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long')
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+[\]{};':"\\|,.<>?~`/-]).+$/, {
        message:
          'Password must contain at least one uppercase letter, one lowercase letter, one number, one special character'
      }),
    repeatPassword: z.string()
  })
  .refine(
    (schema) => {
      return schema.password === schema.repeatPassword
    },
    {
      message: 'Passwords do not match',
      path: ['repeatPassword']
    }
  )

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long')
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+[\]{};':"\\|,.<>?~`/-]).+$/, {
        message:
          'Password must contain at least one uppercase letter, one lowercase letter, one number, one special character'
      }),
    repeatPassword: z.string()
  })
  .refine(
    (schema) => {
      return schema.password === schema.repeatPassword
    },
    {
      message: 'Passwords do not match',
      path: ['repeatPassword']
    }
  )

export const profileSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters long'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters long')
})

export const workspaceSchema = z.object({
  name: z.string().min(3, 'Workspace names must be 3 characters or more.'),
  description: z.string().optional()
})

export const emailSchema = z.string().email('Invalid email format')

export const sendEmailSchema = z.object({
  to: z.string().email('Invalid email format'),
  title: z.string().nonempty('Title is required'),
  message: z.string().nonempty('Title is required')
})
