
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

const PANEL_COLOR = '#121212'
const ACCENT_COLOR = '#F47745'

const CURVE =
  'C 58.76 82, 67 160, 67 250 C 67 340, 58.76 418, 50 500 C 41.24 582, 33 660, 33 750 C 33 840, 41.24 918, 50 1000'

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
    <div
      dir={i18n.dir()}
      style={{ '--login-panel': PANEL_COLOR, '--login-accent': ACCENT_COLOR }}
    className="
  fixed inset-x-0 bottom-0 top-[5.25rem] overflow-y-auto
  px-3 pb-2 sm:top-[1.5rem] sm:px-5 sm:pb-3
  lg:overflow-hidden lg:px-5 lg:pb-3
"
    >
      <div
        className="
          flex min-h-full flex-col overflow-hidden
          rounded-xl bg-(--login-panel)
          lg:h-full lg:flex-row
        "
      >
        {/* Login Form */}
        <section
          className="
            relative flex flex-1 items-center justify-center
            px-6 py-5 sm:px-10 sm:py-6
            lg:w-[50%] lg:flex-none lg:px-12 lg:py-4 xl:px-16
          "
        >
          <div
            className="dark w-full max-w-sm"
            data-theme="dark"
            style={{
              '--accent': ACCENT_COLOR,
              '--accent-foreground': PANEL_COLOR,
              '--accent-hover': `color-mix(in oklab, ${ACCENT_COLOR} 88%, black)`,
              '--focus': ACCENT_COLOR,
              '--danger': 'oklch(0.72 0.17 25)',
            }}
          >
            {/* Logo */}
            <div className="mb-4 flex items-center gap-3">
              <span
                className="
                  flex size-10 shrink-0 items-center justify-center
                  rounded-lg bg-accent text-accent-foreground
                "
              >
                <TbBurger className="size-6" />
              </span>

              <div className="min-w-0">
                <p className="truncate text-lg font-bold text-foreground">
                  {t('app.name')}
                </p>
                <p className="truncate text-sm text-muted">
                  {t('app.adminPanel')}
                </p>
              </div>
            </div>

            {/* Heading */}
            <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
              {t('auth.title')}
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              {t('auth.subtitle')}
            </p>

            {/* Form */}
            <form
              noValidate
              onSubmit={handleSubmit(onSubmit)}
              className="mt-5 flex flex-col gap-3.5"
            >
              {sessionExpired && !formError && (
                <Alert status="warning" title={t('auth.sessionExpired')} />
              )}

              {formError && <Alert status="danger" title={formError} />}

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
                className="mt-0.5 w-full"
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
            relative h-32 w-full shrink-0 overflow-hidden
            border-t-[3px] border-(--login-accent) sm:h-40
            lg:h-auto lg:w-[50%] lg:border-t-0
          "
        >
          <img
            src={settingsImage}
            alt=""
            draggable={false}
            className="
              absolute inset-0 size-full object-cover
              object-[45%_50%] lg:object-[36%_50%]
              rtl:lg:object-[46%_50%]
            "
          />

          <div className="absolute inset-0 bg-black/20" />

          {/* S-shaped divider */}
          <svg
            viewBox="0 0 100 1000"
            preserveAspectRatio="none"
            aria-hidden="true"
            className={`
              pointer-events-none absolute top-0 hidden h-full w-[calc(48%+1px)]
              lg:block
              ${isRTL ? '-right-px scale-x-[-1]' : '-left-px'}
            `}
          >
            <path
              d={`M 0 0 H 50 ${CURVE} H 0 Z`}
              className="fill-(--login-panel)"
            />
            <path
              d={`M 50 0 ${CURVE}`}
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              className="stroke-(--login-accent)"
            />
          </svg>
        </section>
      </div>
    </div>
  )
}
