
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { TbBurger } from 'react-icons/tb'
import { useTranslation } from 'react-i18next'
import { Alert, Button, FormField, PasswordInput } from '@/components/common'
import { useLogin } from '@/hooks/useAuth'
import { loginSchema } from '@/schemas/auth.schema'
import { getApiMessage, getFieldErrors, getStatus } from '@/services/api/errors'
import { AuthResponseError } from '@/services/auth.service'
import { useAuthStore } from '@/store/useAuthStore'
import settingsImage from '@/assets/images/Modern Security Settings Dashboard.png'

function describeLoginError(error, t) {
  if (error instanceof AuthResponseError) return t('errors.unexpectedResponse')

  const status = getStatus(error)

  if (!status) return t('errors.network')
  if (status === 401) return t('auth.invalidCredentials')
  if (status === 403) return t('errors.forbidden')
  if (status === 429) return t('errors.tooManyAttempts')
  if (status >= 500) return t('errors.server')

  return getApiMessage(error) ?? t('errors.generic')
}

export default function Login() {
  const { t, i18n } = useTranslation()
  const login = useLogin()
  const sessionExpired = useAuthStore((state) => state.sessionExpired)

  const [formError, setFormError] = useState(null)

  const { control, handleSubmit, setError } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = ({ email, password }) => {
    if (login.isPending) return

    setFormError(null)

    login.mutate(
      { email, password },
      {
        onError: (error) => {
          const fieldErrors = getFieldErrors(error)
          const fields = ['email', 'password'].filter(
            (field) => fieldErrors[field],
          )

          fields.forEach((field) =>
            setError(field, {
              type: 'server',
              message: fieldErrors[field],
            }),
          )

          if (fields.length === 0) {
            setFormError(describeLoginError(error, t))
          }
        },
      },
    )
  }

  const isRTL = i18n.dir() === 'rtl'

  return (
    <main
      dir={i18n.dir()}
      className="flex min-h-dvh w-full overflow-hidden bg-black"
    >
      {/* Login Form */}
      <section
        className="
          relative z-10 flex min-h-dvh w-full
          items-center justify-center bg-black
          px-6 py-10 sm:px-10
          lg:w-[45%] lg:flex-none lg:flex-none lg:px-12
          xl:px-16
        "
      >
        <div className="w-full max-w-sm">
          {/* Logo */}
          <div className="mb-7 flex items-center gap-3">
            <span
              className="
                flex size-11 shrink-0 items-center justify-center
                rounded-xl bg-brand text-brand-foreground
              "
            >
              <TbBurger className="size-6" />
            </span>

            <div className="min-w-0">
              <p className="text-lg font-bold text-white">
                {t('app.name')}
              </p>
              <p className="text-xs text-white/50">
                {t('app.adminPanel')}
              </p>
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            {t('auth.title')}
          </h1>

          <p className="mt-2 text-sm leading-6 text-white/55">
            {t('auth.subtitle')}
          </p>

          {/* Form */}
          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="mt-7 flex flex-col gap-4"
          >
            {sessionExpired && !formError && (
              <Alert
                status="warning"
                title={t('auth.sessionExpired')}
              />
            )}

            {formError && (
              <Alert status="danger" title={formError} />
            )}

            <FormField
              control={control}
              name="email"
              type="email"
              label={t('auth.email')}
              placeholder="name@example.com"
              autoComplete="username"
              inputMode="email"
              autoFocus
            />

            <FormField
              control={control}
              name="password"
              component={PasswordInput}
              label={t('auth.password')}
              autoComplete="current-password"
            />

            <Button
              type="submit"
              className="mt-1 w-full"
              isLoading={login.isPending}
            >
              {t('auth.submit')}
            </Button>
          </form>
        </div>
      </section>

      {/* Settings Image */}
      <section
        className="
          relative hidden min-h-dvh w-1/2 lg:w-[55%]
          overflow-hidden bg-black lg:block
        "
      >
        <img
          src={settingsImage}
          alt="BurgerHub settings"
          className="absolute inset-0 size-full object-cover"
        />

        <div className="absolute inset-0 bg-black/10" />

        {/* Wide Smooth Curve Divider */}
        <svg
          viewBox="0 0 300 1000"
          preserveAspectRatio="none"
          className={`
            pointer-events-none absolute inset-y-0 h-full w-[55%]
            ${isRTL ? 'right-0 scale-x-[-1]' : 'left-0'}
          `}
        >
          <path
            d="
              M 0 0
              H 175
              C 330 170, 330 330, 190 500
              C 65 655, 75 825, 190 1000
              H 0 Z
            "
            fill="#000000"
          />

          <path
            d="
              M 175 0
              C 330 170, 330 330, 190 500
              C 65 655, 75 825, 190 1000
            "
            fill="none"
            stroke="#F47745"
            strokeWidth="4"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </section>
    </main>
  )
}
