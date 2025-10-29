import AuthForm from '../AuthForm'

export default function AuthFormExample() {
  return (
    <AuthForm 
      mode="signin" 
      onSubmit={(email, password) => console.log('Auth submitted:', email, password)} 
      onBack={() => console.log('Back clicked')}
    />
  )
}
