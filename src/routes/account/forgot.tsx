import { createFileRoute, Link } from '@tanstack/react-router'
import { AuthForm } from '../../components/comments/AuthForm'
import { AuthCard, accountHead } from '../../components/account/AuthCard'
import { fa as A } from '../../components/account/strings'

export const Route = createFileRoute('/account/forgot')({
  head: () => accountHead('فراموشی رمز عبور', 'پیوندی برای ساختن رمز تازه به ایمیلتان می‌فرستیم.', '/account/forgot'),
  component: () => (
    <AuthCard title={A.forgotTitle} foot={<Link to="/account/login" className="ih-c-link">{A.backToLogin}</Link>}>
      <AuthForm locale="fa" initial="forgot" headless />
    </AuthCard>
  ),
})
