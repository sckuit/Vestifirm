import LandingPage from '../LandingPage'

export default function LandingPageExample() {
  return <LandingPage onCodeSubmit={(code) => console.log('Code submitted:', code)} />
}
